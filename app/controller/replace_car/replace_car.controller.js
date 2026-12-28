const { Op } = require("sequelize");
const { sequelize } = require("../../config/db");
const ReplaceCar = require("../../models/replace_car.model");
const CompanyReserveCars = require("../../models/company_reserve_cars.model");
const Company = require("../../models/company.model");
const VehicleInfo = require("../../models/vehicle_info.model");
const Category = require("../../models/category.model");
const Driver = require("../../models/driver.model");
require("../../models/category_vehical_map.model");
const {
  getTodayDateOnly,
  getBookedVehicleIds,
  checkVehicleConflict,
  deactivateExpiredCompanyReserves,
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
    model: VehicleInfo,
    as: "vehicle",
    attributes: ["id", "vehicle_no", "no_of_seat", "insourcing", "status"],
    include: [
      {
        model: Category,
        as: "categories",
        through: { attributes: [] },
        required: false,
      },
    ],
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
  vehicle,
  transportId,
  startDate,
  endDate,
  excludeReplaceCarId = null,
  transaction = null,
}) => {
  await deactivateExpiredCompanyReserves({ transaction });

  if (
    Number(companyReserve.status) !== 1 ||
    (companyReserve.end_date && companyReserve.end_date < getTodayDateOnly())
  ) {
    return {
      statusCode: 400,
      message: "Cannot assign a replacement car to an inactive or expired fixed booking",
    };
  }

  if (Number(vehicle.status) !== 1) {
    return {
      statusCode: 400,
      message: "Replacement vehicle must be active",
    };
  }

  if (Number(vehicle.insourcing) !== 1) {
    return {
      statusCode: 400,
      message:
        "Outsourcing vehicles cannot be used as replacement cars for fixed bookings. Only insourcing vehicles are allowed.",
    };
  }

  if (Number(transportId) === Number(companyReserve.transport_id)) {
    return {
      statusCode: 400,
      message: "Replacement vehicle cannot be the same as the original reserved vehicle",
    };
  }

  if (endDate && endDate < getTodayDateOnly()) {
    return {
      statusCode: 400,
      message: "end_date cannot be in the past for an active replacement car",
    };
  }

  const vehicleConflict = await checkVehicleConflict(transportId, {
    targetMode: "replace",
    excludeReplaceCarId,
    startDate,
    endDate,
    transaction,
  });
  if (vehicleConflict) {
    return {
      statusCode: 409,
      message: vehicleConflict.message,
    };
  }

  return null;
};

// 0. Get Available Vehicles for Replacement (excludes cars booked in Fixed, On-Demand, or overlapping ReplaceCar)
exports.getAvailableTransports = async (req, res) => {
  try {
    const { company_reserve_id, start_date, end_date, exclude_id, min_seats, search } = req.query;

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

    const excludeReplaceCarId = exclude_id ? parsePositiveInt(exclude_id) : null;
    const { allBookedVehicleIds } = await getBookedVehicleIds({
      excludeReplaceCarId,
      startDate,
      endDate,
    });

    const excludedIds = new Set(allBookedVehicleIds);
    if (company_reserve_id !== undefined && company_reserve_id !== "") {
      const companyReserveId = parsePositiveInt(company_reserve_id);
      if (!companyReserveId) {
        return res.status(400).json({
          success: false,
          message: "Invalid company_reserve_id parameter",
        });
      }
      const reserve = await CompanyReserveCars.findByPk(companyReserveId);
      if (reserve && reserve.transport_id) {
        excludedIds.add(Number(reserve.transport_id));
      }
    }

    const vehicleWhere = { status: 1, insourcing: 1 };
    if (excludedIds.size > 0) {
      vehicleWhere.id = { [Op.notIn]: [...excludedIds] };
    }
    if (min_seats && Number(min_seats) > 0) {
      vehicleWhere.no_of_seat = { [Op.gte]: Number(min_seats) };
    }
    if (search && String(search).trim()) {
      vehicleWhere.vehicle_no = { [Op.like]: `%${String(search).trim()}%` };
    }

    const availableVehicles = await VehicleInfo.findAll({
      where: vehicleWhere,
      include: [
        {
          model: Category,
          as: "categories",
          through: { attributes: [] },
          attributes: ["id", "category_name", "short_name", "status"],
          required: false,
        },
      ],
      order: [["no_of_seat", "ASC"]],
    });

    const formatted = availableVehicles.map((v) => {
      const cats = v.categories || [];
      const transCat = cats.find(
        (c) => (c.short_name || "").toLowerCase() === "transport_type"
      );
      const vehicleCat = cats.find(
        (c) =>
          (c.short_name || "").toLowerCase() === "car_type" ||
          (c.short_name || "").toLowerCase() === "bus_type"
      );

      return {
        id: v.id,
        transport_id: v.id,
        vehicle_no: v.vehicle_no,
        no_of_seat: v.no_of_seat,
        insourcing: v.insourcing,
        status: v.status,
        transport_type: transCat ? transCat.category_name : null,
        vehicle_type: vehicleCat ? vehicleCat.category_name : null,
        categories: cats,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Available replacement vehicles fetched successfully",
      total: formatted.length,
      data: formatted,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get Available Replace Transports Error:",
      "Failed to fetch available replacement vehicles",
      error
    );
  }
};

// 1. Create a replacement car record for a fixed booking (company_reserve_cars)
exports.createReplaceCar = async (req, res) => {
  try {
    const { company_reserve_id, transport_id, start_date, end_date, status } = req.body;

    const companyReserveId = parsePositiveInt(company_reserve_id);
    if (!companyReserveId) {
      return res.status(400).json({
        success: false,
        message: "Valid company_reserve_id is required",
      });
    }

    const transportId = parsePositiveInt(transport_id);
    if (!transportId) {
      return res.status(400).json({
        success: false,
        message: "Valid transport_id is required",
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

    const [companyReserve, vehicle] = await Promise.all([
      CompanyReserveCars.findByPk(companyReserveId),
      VehicleInfo.findByPk(transportId),
    ]);

    if (!companyReserve) {
      return res.status(404).json({
        success: false,
        message: `Fixed booking (company_reserve_cars) with ID ${companyReserveId} not found`,
      });
    }

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: `Vehicle with ID ${transportId} not found`,
      });
    }

    const created = await sequelize.transaction(async (t) => {
      if (statusResult.value === 1) {
        const validationFailure = await validateReplacementActivation({
          companyReserve,
          vehicle,
          transportId,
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
          model: ReplaceCar,
          companyReserveId,
          startDate,
          endDate,
          transaction: t,
        });
      }

      const now = new Date();
      return ReplaceCar.create(
        {
          company_reserve_id: companyReserveId,
          transport_id: transportId,
          start_date: startDate,
          end_date: endDate,
          status: statusResult.value,
          created_at: now,
          updated_at: now,
        },
        { transaction: t }
      );
    });

    const fullRecord = await ReplaceCar.findByPk(created.id, {
      include: includeRelations,
    });

    return res.status(201).json({
      success: true,
      message: "Replacement car assigned successfully",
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
      "Create ReplaceCar Error:",
      "Failed to assign replacement car",
      error
    );
  }
};

// 2. Get all replacement cars (supports ?company_reserve_id=&company_id=&transport_id=&status=&active_on=&current=&search=)
exports.getAllReplaceCars = async (req, res) => {
  try {
    const {
      company_reserve_id,
      company_id,
      transport_id,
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

    if (transport_id !== undefined && transport_id !== "") {
      const transportId = parsePositiveInt(transport_id);
      if (!transportId) {
        return res.status(400).json({
          success: false,
          message: "Invalid transport_id filter",
        });
      }
      where.transport_id = transportId;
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
      if (inc.as === "vehicle" && search && String(search).trim()) {
        return {
          ...inc,
          where: {
            vehicle_no: { [Op.like]: `%${String(search).trim()}%` },
          },
          required: true,
        };
      }
      return inc;
    });

    const records = await ReplaceCar.findAll({
      where,
      include: includes,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Replacement cars fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get All ReplaceCars Error:",
      "Failed to fetch replacement cars",
      error
    );
  }
};

// 3. Get replacement cars by company_reserve_id
exports.getReplaceCarsByReserveId = async (req, res) => {
  try {
    const companyReserveId = parsePositiveInt(req.params.company_reserve_id);
    if (!companyReserveId) {
      return res.status(400).json({
        success: false,
        message: "Valid company_reserve_id is required",
      });
    }

    const companyReserve = await CompanyReserveCars.findByPk(companyReserveId);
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

    const records = await ReplaceCar.findAll({
      where,
      include: includeRelations,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Fixed booking replacement cars fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get ReplaceCars By Reserve ID Error:",
      "Failed to fetch fixed booking replacement cars",
      error
    );
  }
};

// 4. Get replacement cars by company_id
exports.getReplaceCarsByCompanyId = async (req, res) => {
  try {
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

    const records = await ReplaceCar.findAll({
      where,
      include: includes,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Company replacement cars fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get ReplaceCars By Company ID Error:",
      "Failed to fetch company replacement cars",
      error
    );
  }
};

// 5. Get single replacement car by ID
exports.getReplaceCarById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceCar.findByPk(id, {
      include: includeRelations,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement car record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Replacement car fetched successfully",
      data: record,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get ReplaceCar By ID Error:",
      "Failed to fetch replacement car",
      error
    );
  }
};

// 6. Update replacement car by ID
exports.updateReplaceCar = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceCar.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement car record not found",
      });
    }

    const { company_reserve_id, transport_id, start_date, end_date, status } = req.body;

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

    let nextTransportId = record.transport_id;
    if (transport_id !== undefined) {
      const parsedTransportId = parsePositiveInt(transport_id);
      if (!parsedTransportId) {
        return res.status(400).json({
          success: false,
          message: "Valid transport_id is required",
        });
      }
      nextTransportId = parsedTransportId;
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

    const [companyReserve, vehicle] = await Promise.all([
      CompanyReserveCars.findByPk(nextCompanyReserveId),
      VehicleInfo.findByPk(nextTransportId),
    ]);

    if (!companyReserve) {
      return res.status(404).json({
        success: false,
        message: `Fixed booking (company_reserve_cars) with ID ${nextCompanyReserveId} not found`,
      });
    }

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: `Vehicle with ID ${nextTransportId} not found`,
      });
    }

    await sequelize.transaction(async (t) => {
      if (statusResult.value === 1) {
        const validationFailure = await validateReplacementActivation({
          companyReserve,
          vehicle,
          transportId: nextTransportId,
          startDate: nextStartDate,
          endDate: nextEndDate,
          excludeReplaceCarId: id,
          transaction: t,
        });
        if (validationFailure) {
          const err = new Error(validationFailure.message);
          err.statusCode = validationFailure.statusCode;
          throw err;
        }

        await supersedeOverlappingReplacements({
          model: ReplaceCar,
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
          transport_id: nextTransportId,
          start_date: nextStartDate,
          end_date: nextEndDate,
          status: statusResult.value,
          updated_at: new Date(),
        },
        { transaction: t }
      );
    });

    const updatedRecord = await ReplaceCar.findByPk(id, {
      include: includeRelations,
    });

    return res.status(200).json({
      success: true,
      message: "Replacement car updated successfully",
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
      "Update ReplaceCar Error:",
      "Failed to update replacement car",
      error
    );
  }
};

// 7. Toggle status (Active 1 <-> Inactive 0)
exports.toggleReplaceCarStatus = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceCar.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement car record not found",
      });
    }

    const newStatus = Number(record.status) === 1 ? 0 : 1;

    await sequelize.transaction(async (t) => {
      if (newStatus === 1) {
        const [companyReserve, vehicle] = await Promise.all([
          CompanyReserveCars.findByPk(record.company_reserve_id, { transaction: t }),
          VehicleInfo.findByPk(record.transport_id, { transaction: t }),
        ]);

        if (!companyReserve) {
          const err = new Error(
            `Fixed booking (company_reserve_cars) with ID ${record.company_reserve_id} not found`
          );
          err.statusCode = 404;
          throw err;
        }

        if (!vehicle) {
          const err = new Error(`Vehicle with ID ${record.transport_id} not found`);
          err.statusCode = 404;
          throw err;
        }

        const validationFailure = await validateReplacementActivation({
          companyReserve,
          vehicle,
          transportId: record.transport_id,
          startDate: record.start_date,
          endDate: record.end_date,
          excludeReplaceCarId: id,
          transaction: t,
        });
        if (validationFailure) {
          const err = new Error(validationFailure.message);
          err.statusCode = validationFailure.statusCode;
          throw err;
        }

        await supersedeOverlappingReplacements({
          model: ReplaceCar,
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
      message: "Replacement car status updated successfully",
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
      "Toggle ReplaceCar Status Error:",
      "Failed to toggle replacement car status",
      error
    );
  }
};

// 8. Delete replacement car by ID
exports.deleteReplaceCar = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await ReplaceCar.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Replacement car record not found",
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: "Replacement car deleted successfully",
    });
  } catch (error) {
    return sendServerError(
      res,
      "Delete ReplaceCar Error:",
      "Failed to delete replacement car",
      error
    );
  }
};
