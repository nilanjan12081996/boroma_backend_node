const { Op } = require("sequelize");
const { sequelize } = require("../../config/db");
const ReplaceDriver = require("../../models/replace_driver.model");
const CompanyReserveCars = require("../../models/company_reserve_cars.model");
const Company = require("../../models/company.model");
const VehicleInfo = require("../../models/vehicle_info.model");
const Driver = require("../../models/driver.model");
const {
  getTodayDateOnly,
  deactivateExpiredCompanyReserves,
  deactivateExpiredReplaceDrivers,
  resolveEffectiveDriver,
  getBookedDriverIds,
  checkDriverConflict,
  supersedeOverlappingReplacements,
} = require("../../utils/fleetAvailability");

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const includeRelations = [
  {
    model: CompanyReserveCars,
    as: "companyReserve",
    include: [
      {
        model: Company,
        as: "company",
        attributes: ["id", "company_name", "company_email", "status"],
      },
      {
        model: VehicleInfo,
        as: "vehicle",
        attributes: ["id", "vehicle_no", "no_of_seat", "insourcing", "status"],
      },
      {
        model: Driver,
        as: "driver",
        attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
        required: false,
      },
    ],
  },
  {
    model: Driver,
    as: "driver",
    attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
  },
];

const parsePositiveInt = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const normalizeDateField = (value) => {
  if (value === undefined) {
    return { provided: false };
  }
  if (value === null || String(value).trim() === "") {
    return { provided: true, value: null };
  }

  const trimmed = String(value).trim();
  if (!DATE_REGEX.test(trimmed)) {
    return { provided: true, error: true };
  }

  const [year, month, day] = trimmed.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() + 1 !== month ||
    parsed.getUTCDate() !== day
  ) {
    return { provided: true, error: true };
  }

  return { provided: true, value: trimmed };
};

const normalizeStatus = (value, defaultValue = 1) => {
  if (value === undefined) {
    return { provided: false, value: defaultValue };
  }
  if (value === null || value === "") {
    return { provided: true, error: true };
  }
  const num = Number(value);
  if (num !== 0 && num !== 1) {
    return { provided: true, error: true };
  }
  return { provided: true, value: num };
};

const sendServerError = (res, logPrefix, message, error) => {
  console.error(logPrefix, error);
  return res.status(500).json({
    success: false,
    message,
    error: error.message,
  });
};

const validateReplacementActivation = async ({
  companyReserve,
  driver,
  driverId,
  startDate,
  endDate,
  excludeReplaceDriverId = null,
  transaction = null,
}) => {
  await Promise.all([
    deactivateExpiredCompanyReserves({ transaction }),
    deactivateExpiredReplaceDrivers({ transaction }),
  ]);

  if (
    Number(companyReserve.status) !== 1 ||
    (companyReserve.end_date && companyReserve.end_date < getTodayDateOnly())
  ) {
    return {
      statusCode: 400,
      message: "Cannot assign a replacement driver to an inactive or expired fixed booking",
    };
  }

  if (Number(driver.status) !== 1) {
    return {
      statusCode: 400,
      message: "Replacement driver must be active",
    };
  }

  if (companyReserve.driver_id && Number(driverId) === Number(companyReserve.driver_id)) {
    return {
      statusCode: 400,
      message: "Replacement driver cannot be the same as the original assigned driver",
    };
  }

  const today = getTodayDateOnly();
  if (endDate && endDate < today) {
    return {
      statusCode: 400,
      message: "end_date cannot be in the past for an active replacement driver",
    };
  }

  const driverConflict = await checkDriverConflict(driverId, {
    targetMode: "replace",
    excludeReplaceDriverId,
    startDate,
    endDate,
    transaction,
  });
  if (driverConflict) {
    return {
      statusCode: 409,
      message: driverConflict.message,
    };
  }

  return null;
};

// 0. Get Available Drivers for Replacement (excludes drivers booked in Fixed, On-Demand, or overlapping ReplaceDriver)
exports.getAvailableDrivers = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();

    const { company_reserve_id, start_date, end_date, exclude_id, search } = req.query;

    const startDateResult = normalizeDateField(start_date);
    if (startDateResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid start_date format. Expected YYYY-MM-DD",
      });
    }

    const endDateResult = normalizeDateField(end_date);
    if (endDateResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid end_date format. Expected YYYY-MM-DD",
      });
    }

    const startDate = startDateResult.provided ? startDateResult.value : null;
    const endDate = endDateResult.provided ? endDateResult.value : null;

    if (startDate && endDate && endDate < startDate) {
      return res.status(400).json({
        success: false,
        message: "end_date cannot be earlier than start_date",
      });
    }

    const excludeReplaceDriverId = exclude_id ? parsePositiveInt(exclude_id) : null;
    const { allBookedDriverIds } = await getBookedDriverIds({
      excludeReplaceDriverId,
      startDate,
      endDate,
    });

    const excludedIds = new Set(allBookedDriverIds);
    if (company_reserve_id !== undefined && company_reserve_id !== "") {
      const companyReserveId = parsePositiveInt(company_reserve_id);
      if (!companyReserveId) {
        return res.status(400).json({
          success: false,
          message: "Invalid company_reserve_id parameter",
        });
      }
      const reserve = await CompanyReserveCars.findByPk(companyReserveId);
      if (reserve && reserve.driver_id) {
        excludedIds.add(Number(reserve.driver_id));
      }
    }

    const driverWhere = { status: 1 };
    if (excludedIds.size > 0) {
      driverWhere.id = { [Op.notIn]: [...excludedIds] };
    }
    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      driverWhere[Op.or] = [
        { driver_name: { [Op.like]: term } },
        { driver_phone: { [Op.like]: term } },
        { driver_email: { [Op.like]: term } },
      ];
    }

    const availableDrivers = await Driver.findAll({
      where: driverWhere,
      attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Available replacement drivers fetched successfully",
      total: availableDrivers.length,
      data: availableDrivers,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get Available Replace Drivers Error:",
      "Failed to fetch available replacement drivers",
      error
    );
  }
};

// 1. Create a replacement driver record for a fixed booking (company_reserve_cars)
// Original driver in company_reserve_cars stays untouched and automatically resumes after end_date.
exports.createReplaceDriver = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();

    const { company_reserve_id, driver_id, start_date, end_date, status } = req.body;

    const companyReserveId = parsePositiveInt(company_reserve_id);
    if (!companyReserveId) {
      return res.status(400).json({
        success: false,
        message: "Valid company_reserve_id is required",
      });
    }

    const driverId = parsePositiveInt(driver_id);
    if (!driverId) {
      return res.status(400).json({
        success: false,
        message: "Valid driver_id is required",
      });
    }

    const startDateResult = normalizeDateField(start_date);
    if (startDateResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid start_date format. Expected YYYY-MM-DD",
      });
    }

    const endDateResult = normalizeDateField(end_date);
    if (endDateResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid end_date format. Expected YYYY-MM-DD",
      });
    }

    const startDate = startDateResult.provided ? startDateResult.value : null;
    const endDate = endDateResult.provided ? endDateResult.value : null;

    if (startDate && endDate && endDate < startDate) {
      return res.status(400).json({
        success: false,
        message: "end_date cannot be earlier than start_date",
      });
    }

    const statusResult = normalizeStatus(status, 1);
    if (statusResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Expected 1 (active) or 0 (inactive)",
      });
    }

    const [companyReserve, driver] = await Promise.all([
      CompanyReserveCars.findByPk(companyReserveId),
      Driver.findByPk(driverId),
    ]);

    if (!companyReserve) {
      return res.status(404).json({
        success: false,
        message: `Fixed booking (company_reserve_cars) with ID ${companyReserveId} not found`,
      });
    }

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: `Driver with ID ${driverId} not found`,
      });
    }

    const created = await sequelize.transaction(async (t) => {
      if (statusResult.value === 1) {
        const validationFailure = await validateReplacementActivation({
          companyReserve,
          driver,
          driverId,
          startDate,
          endDate,
          transaction: t,
        });
        if (validationFailure) {
          const err = new Error(validationFailure.message);
          err.statusCode = validationFailure.statusCode;
          throw err;
        }

        await supersedeOverlappingReplacements({
          model: ReplaceDriver,
          companyReserveId,
          startDate,
          endDate,
          transaction: t,
        });
      }

      const now = new Date();
      return ReplaceDriver.create(
        {
          company_reserve_id: companyReserveId,
          driver_id: driverId,
          start_date: startDate,
          end_date: endDate,
          status: statusResult.value,
          created_at: now,
          updated_at: now,
        },
        { transaction: t }
      );
    });

    const fullRecord = await ReplaceDriver.findByPk(created.id, {
      include: includeRelations,
    });

    return res.status(201).json({
      success: true,
      message: "Replacement driver assigned successfully",
      data: fullRecord,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    return sendServerError(
      res,
      "Create ReplaceDriver Error:",
      "Failed to assign replacement driver",
      error
    );
  }
};

// 2. Get all replacement drivers (supports ?company_reserve_id=&company_id=&driver_id=&status=&active_on=&current=&search=)
exports.getAllReplaceDrivers = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();

    const {
      company_reserve_id,
      company_id,
      driver_id,
      status,
      active_on,
      current,
      search,
    } = req.query;

    const where = {};

    if (company_reserve_id !== undefined && company_reserve_id !== "") {
      const companyReserveId = parsePositiveInt(company_reserve_id);
      if (!companyReserveId) {
        return res.status(400).json({
          success: false,
          message: "Invalid company_reserve_id filter",
        });
      }
      where.company_reserve_id = companyReserveId;
    }

    if (driver_id !== undefined && driver_id !== "") {
      const driverId = parsePositiveInt(driver_id);
      if (!driverId) {
        return res.status(400).json({
          success: false,
          message: "Invalid driver_id filter",
        });
      }
      where.driver_id = driverId;
    }

    if (status !== undefined && status !== "") {
      const statusResult = normalizeStatus(status);
      if (statusResult.error) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter. Expected 1 or 0",
        });
      }
      where.status = statusResult.value;
    }

    let filterDate = null;
    if (active_on !== undefined && active_on !== "") {
      const activeOnResult = normalizeDateField(active_on);
      if (activeOnResult.error || !activeOnResult.value) {
        return res.status(400).json({
          success: false,
          message: "Invalid active_on date filter. Expected YYYY-MM-DD",
        });
      }
      filterDate = activeOnResult.value;
    } else if (String(current).toLowerCase() === "true") {
      filterDate = getTodayDateOnly();
    }

    if (filterDate) {
      where[Op.and] = [
        { [Op.or]: [{ start_date: null }, { start_date: { [Op.lte]: filterDate } }] },
        { [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: filterDate } }] },
      ];
    }

    let companyIdFilter = null;
    if (company_id !== undefined && company_id !== "") {
      companyIdFilter = parsePositiveInt(company_id);
      if (!companyIdFilter) {
        return res.status(400).json({
          success: false,
          message: "Invalid company_id filter",
        });
      }
    }

    const includes = includeRelations.map((inc) => {
      if (inc.as === "companyReserve" && companyIdFilter) {
        return {
          ...inc,
          where: { company_id: companyIdFilter },
          required: true,
        };
      }
      if (inc.as === "driver" && search && String(search).trim()) {
        const term = `%${String(search).trim()}%`;
        return {
          ...inc,
          where: {
            [Op.or]: [
              { driver_name: { [Op.like]: term } },
              { driver_phone: { [Op.like]: term } },
              { driver_email: { [Op.like]: term } },
            ],
          },
          required: true,
        };
      }
      return inc;
    });

    const records = await ReplaceDriver.findAll({
      where,
      include: includes,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Replacement drivers fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get All ReplaceDrivers Error:",
      "Failed to fetch replacement drivers",
      error
    );
  }
};

// 3. Get replacement drivers by company_reserve_id (also returns effective_driver)
exports.getReplaceDriversByReserveId = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();

    const companyReserveId = parsePositiveInt(req.params.company_reserve_id);
    if (!companyReserveId) {
      return res.status(400).json({
        success: false,
        message: "Valid company_reserve_id is required",
      });
    }

    const companyReserve = await CompanyReserveCars.findByPk(companyReserveId, {
      include: [
        {
          model: Driver,
          as: "driver",
          attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
          required: false,
        },
        {
          model: ReplaceDriver,
          as: "replaceDrivers",
          required: false,
          include: [
            {
              model: Driver,
              as: "driver",
              attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
            },
          ],
        },
      ],
    });

    if (!companyReserve) {
      return res.status(404).json({
        success: false,
        message: `Fixed booking (company_reserve_cars) with ID ${companyReserveId} not found`,
      });
    }

    const where = { company_reserve_id: companyReserveId };
    if (req.query.status !== undefined && req.query.status !== "") {
      const statusResult = normalizeStatus(req.query.status);
      if (statusResult.error) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter. Expected 1 or 0",
        });
      }
      where.status = statusResult.value;
    }

    const records = await ReplaceDriver.findAll({
      where,
      include: includeRelations,
      order: [["id", "DESC"]],
    });

    const driverResolution = resolveEffectiveDriver(companyReserve);

    return res.status(200).json({
      success: true,
      message: "Fixed booking replacement drivers fetched successfully",
      ...driverResolution,
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get ReplaceDrivers By Reserve ID Error:",
      "Failed to fetch fixed booking replacement drivers",
      error
    );
  }
};

// 4. Get replacement drivers by company_id
exports.getReplaceDriversByCompanyId = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();

    const companyId = parsePositiveInt(req.params.company_id);
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: "Valid company_id is required",
      });
    }

    const company = await Company.findByPk(companyId);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: `Company with ID ${companyId} not found`,
      });
    }

    const where = {};
    if (req.query.status !== undefined && req.query.status !== "") {
      const statusResult = normalizeStatus(req.query.status);
      if (statusResult.error) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter. Expected 1 or 0",
        });
      }
      where.status = statusResult.value;
    }

    const includes = includeRelations.map((inc) => {
      if (inc.as === "companyReserve") {
        return {
          ...inc,
          where: { company_id: companyId },
          required: true,
        };
      }
      return inc;
    });

    const records = await ReplaceDriver.findAll({
      where,
      include: includes,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Company replacement drivers fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get ReplaceDrivers By Company ID Error:",
      "Failed to fetch company replacement drivers",
      error
    );
  }
};

// 5. Get single replacement driver by ID
exports.getReplaceDriverById = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();

    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceDriver.findByPk(id, {
      include: includeRelations,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement driver record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Replacement driver fetched successfully",
      data: record,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get ReplaceDriver By ID Error:",
      "Failed to fetch replacement driver",
      error
    );
  }
};

// 6. Update replacement driver by ID
exports.updateReplaceDriver = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();

    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceDriver.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement driver record not found",
      });
    }

    const { company_reserve_id, driver_id, start_date, end_date, status } = req.body;

    let nextCompanyReserveId = record.company_reserve_id;
    if (company_reserve_id !== undefined) {
      const parsedReserveId = parsePositiveInt(company_reserve_id);
      if (!parsedReserveId) {
        return res.status(400).json({
          success: false,
          message: "Valid company_reserve_id is required",
        });
      }
      nextCompanyReserveId = parsedReserveId;
    }

    let nextDriverId = record.driver_id;
    if (driver_id !== undefined) {
      const parsedDriverId = parsePositiveInt(driver_id);
      if (!parsedDriverId) {
        return res.status(400).json({
          success: false,
          message: "Valid driver_id is required",
        });
      }
      nextDriverId = parsedDriverId;
    }

    const startDateResult = normalizeDateField(start_date);
    if (startDateResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid start_date format. Expected YYYY-MM-DD",
      });
    }

    const endDateResult = normalizeDateField(end_date);
    if (endDateResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid end_date format. Expected YYYY-MM-DD",
      });
    }

    const nextStartDate = startDateResult.provided ? startDateResult.value : record.start_date;
    const nextEndDate = endDateResult.provided ? endDateResult.value : record.end_date;

    if (nextStartDate && nextEndDate && nextEndDate < nextStartDate) {
      return res.status(400).json({
        success: false,
        message: "end_date cannot be earlier than start_date",
      });
    }

    const statusResult = normalizeStatus(status, record.status);
    if (statusResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Expected 1 (active) or 0 (inactive)",
      });
    }

    const [companyReserve, driver] = await Promise.all([
      CompanyReserveCars.findByPk(nextCompanyReserveId),
      Driver.findByPk(nextDriverId),
    ]);

    if (!companyReserve) {
      return res.status(404).json({
        success: false,
        message: `Fixed booking (company_reserve_cars) with ID ${nextCompanyReserveId} not found`,
      });
    }

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: `Driver with ID ${nextDriverId} not found`,
      });
    }

    await sequelize.transaction(async (t) => {
      if (statusResult.value === 1) {
        const validationFailure = await validateReplacementActivation({
          companyReserve,
          driver,
          driverId: nextDriverId,
          startDate: nextStartDate,
          endDate: nextEndDate,
          excludeReplaceDriverId: id,
          transaction: t,
        });
        if (validationFailure) {
          const err = new Error(validationFailure.message);
          err.statusCode = validationFailure.statusCode;
          throw err;
        }

        await supersedeOverlappingReplacements({
          model: ReplaceDriver,
          companyReserveId: nextCompanyReserveId,
          startDate: nextStartDate,
          endDate: nextEndDate,
          excludeId: id,
          transaction: t,
        });
      }

      await record.update(
        {
          company_reserve_id: nextCompanyReserveId,
          driver_id: nextDriverId,
          start_date: nextStartDate,
          end_date: nextEndDate,
          status: statusResult.value,
          updated_at: new Date(),
        },
        { transaction: t }
      );
    });

    const updatedRecord = await ReplaceDriver.findByPk(id, {
      include: includeRelations,
    });

    return res.status(200).json({
      success: true,
      message: "Replacement driver updated successfully",
      data: updatedRecord,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    return sendServerError(
      res,
      "Update ReplaceDriver Error:",
      "Failed to update replacement driver",
      error
    );
  }
};

// 7. Toggle status (Active 1 <-> Inactive 0)
exports.toggleReplaceDriverStatus = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceDriver.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement driver record not found",
      });
    }

    const newStatus = Number(record.status) === 1 ? 0 : 1;

    await sequelize.transaction(async (t) => {
      if (newStatus === 1) {
        const [companyReserve, driver] = await Promise.all([
          CompanyReserveCars.findByPk(record.company_reserve_id, { transaction: t }),
          Driver.findByPk(record.driver_id, { transaction: t }),
        ]);

        if (!companyReserve) {
          const err = new Error(
            `Fixed booking (company_reserve_cars) with ID ${record.company_reserve_id} not found`
          );
          err.statusCode = 404;
          throw err;
        }

        if (!driver) {
          const err = new Error(`Driver with ID ${record.driver_id} not found`);
          err.statusCode = 404;
          throw err;
        }

        const validationFailure = await validateReplacementActivation({
          companyReserve,
          driver,
          driverId: record.driver_id,
          startDate: record.start_date,
          endDate: record.end_date,
          excludeReplaceDriverId: id,
          transaction: t,
        });
        if (validationFailure) {
          const err = new Error(validationFailure.message);
          err.statusCode = validationFailure.statusCode;
          throw err;
        }

        await supersedeOverlappingReplacements({
          model: ReplaceDriver,
          companyReserveId: record.company_reserve_id,
          startDate: record.start_date,
          endDate: record.end_date,
          excludeId: id,
          transaction: t,
        });
      }

      await record.update(
        {
          status: newStatus,
          updated_at: new Date(),
        },
        { transaction: t }
      );
    });

    return res.status(200).json({
      success: true,
      message: "Replacement driver status updated successfully",
      data: {
        id: record.id,
        status: newStatus,
        updated_at: record.updated_at,
      },
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    return sendServerError(
      res,
      "Toggle ReplaceDriver Status Error:",
      "Failed to toggle replacement driver status",
      error
    );
  }
};

// 8. Delete replacement driver by ID
exports.deleteReplaceDriver = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceDriver.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement driver record not found",
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: "Replacement driver deleted successfully",
    });
  } catch (error) {
    return sendServerError(
      res,
      "Delete ReplaceDriver Error:",
      "Failed to delete replacement driver",
      error
    );
  }
};
