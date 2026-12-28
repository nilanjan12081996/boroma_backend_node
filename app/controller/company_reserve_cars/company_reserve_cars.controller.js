const { Op } = require("sequelize");
const CompanyReserveCars = require("../../models/company_reserve_cars.model");
const ReplaceCar = require("../../models/replace_car.model");
const ReplaceDriver = require("../../models/replace_driver.model");
const Company = require("../../models/company.model");
const VehicleInfo = require("../../models/vehicle_info.model");
const Category = require("../../models/category.model");
const Driver = require("../../models/driver.model");
require("../../models/category_vehical_map.model");
const {
  deactivateExpiredReplaceDrivers,
  resolveEffectiveDriver,
  getTodayDateOnly,
  getBookedVehicleIds,
  getBookedDriverIds,
  checkVehicleConflict,
  checkDriverConflict,
  deactivateExpiredCompanyReserves,
} = require("../../utils/fleetAvailability");

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const includeRelations = [
  {
    model: Company,
    as: "company",
    attributes: ["id", "company_name", "company_email", "status"],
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
  {
    model: Driver,
    as: "driver",
    attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
    required: false,
  },
  {
    model: ReplaceCar,
    as: "replaceCars",
    required: false,
    include: [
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
    ],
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
        required: false,
      },
    ],
  },
];

const formatReserveWithEffectiveDriver = (record) => {
  const plain = record && typeof record.toJSON === "function" ? record.toJSON() : { ...record };
  const resolution = resolveEffectiveDriver(plain);
  return {
    ...plain,
    effective_driver: resolution.effective_driver,
    is_driver_replaced: resolution.is_driver_replaced,
    active_replace_driver: resolution.active_replace_driver,
  };
};

const parsePositiveInt = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const parseNullablePositiveInt = (value) => {
  if (value === undefined) {
    return { provided: false };
  }
  if (value === null || String(value).trim() === "") {
    return { provided: true, value: null };
  }
  const num = parsePositiveInt(value);
  if (!num) {
    return { provided: true, error: true };
  }
  return { provided: true, value: num };
};

const normalizeTimeField = (value) => {
  if (value === undefined) {
    return { provided: false };
  }
  if (value === null || String(value).trim() === "") {
    return { provided: true, value: null };
  }

  const trimmed = String(value).trim();
  const match = TIME_REGEX.exec(trimmed);
  if (!match) {
    return { provided: true, error: true };
  }

  const hours = match[1];
  const minutes = match[2];
  const seconds = match[3] || "00";
  return { provided: true, value: `${hours}:${minutes}:${seconds}` };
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

const parseQueryDateRange = (query = {}) => {
  const startDateResult = normalizeDateField(query.start_date);
  if (startDateResult.error) {
    return { error: "Invalid start_date format. Expected YYYY-MM-DD" };
  }

  const endDateResult = normalizeDateField(query.end_date);
  if (endDateResult.error) {
    return { error: "Invalid end_date format. Expected YYYY-MM-DD" };
  }

  const startDate = startDateResult.provided ? startDateResult.value : null;
  const endDate = endDateResult.provided ? endDateResult.value : null;

  if (startDate && endDate && endDate < startDate) {
    return { error: "end_date cannot be earlier than start_date" };
  }

  return { startDate, endDate };
};

const resolveActiveDateFilter = (query = {}) => {
  const { active_on, current } = query;
  if (active_on !== undefined && active_on !== "") {
    const activeOnResult = normalizeDateField(active_on);
    if (activeOnResult.error || !activeOnResult.value) {
      return { error: "Invalid active_on date filter. Expected YYYY-MM-DD" };
    }
    return { filterDate: activeOnResult.value };
  }
  if (String(current).toLowerCase() === "true") {
    return { filterDate: getTodayDateOnly() };
  }
  return { filterDate: null };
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

// 0a. Get Available Vehicles for Fixed Booking (excludes cars booked in Fixed or On-Demand Bookings)
exports.getAvailableTransports = async (req, res) => {
  try {
    const { exclude_id, min_seats, search } = req.query;
    const excludeReserveId = exclude_id ? parsePositiveInt(exclude_id) : null;

    const dateRange = parseQueryDateRange(req.query);
    if (dateRange.error) {
      return res.status(400).json({
        success: false,
        message: dateRange.error,
      });
    }

    const { startDate, endDate } = dateRange;
    const { allBookedVehicleIds } = await getBookedVehicleIds({
      excludeReserveId,
      startDate,
      endDate,
      includeUpcomingFixed: !startDate && !endDate,
    });

    const vehicleWhere = { status: 1, insourcing: 1 };
    if (allBookedVehicleIds.length > 0) {
      vehicleWhere.id = { [Op.notIn]: allBookedVehicleIds };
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
      message: "Available transports for fixed booking fetched successfully",
      total: formatted.length,
      data: formatted,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get Available Fixed Transports Error:",
      "Failed to fetch available transports for fixed booking",
      error
    );
  }
};

// 0b. Get Available Drivers for Fixed Booking (excludes drivers booked in Fixed or On-Demand Bookings)
exports.getAvailableDrivers = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();
    const { exclude_id, search } = req.query;
    const excludeReserveId = exclude_id ? parsePositiveInt(exclude_id) : null;

    const dateRange = parseQueryDateRange(req.query);
    if (dateRange.error) {
      return res.status(400).json({
        success: false,
        message: dateRange.error,
      });
    }

    const { startDate, endDate } = dateRange;
    const { allBookedDriverIds } = await getBookedDriverIds({
      excludeReserveId,
      startDate,
      endDate,
      includeUpcomingFixed: !startDate && !endDate,
    });

    const filter = { status: 1 };
    if (allBookedDriverIds.length > 0) {
      filter.id = { [Op.notIn]: allBookedDriverIds };
    }
    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      filter[Op.or] = [
        { driver_name: { [Op.like]: term } },
        { driver_phone: { [Op.like]: term } },
        { driver_email: { [Op.like]: term } },
      ];
    }

    const drivers = await Driver.findAll({
      where: filter,
      attributes: { exclude: ["password", "otp", "otp_exp"] },
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Available drivers for fixed booking fetched successfully",
      total: drivers.length,
      data: drivers,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get Available Fixed Drivers Error:",
      "Failed to fetch available drivers for fixed booking",
      error
    );
  }
};

// 1. Create a new company reserved car (fixed booking) entry
exports.createCompanyReserveCar = async (req, res) => {
  try {
    const {
      company_id,
      transport_id,
      driver_id,
      close_time,
      start_date,
      end_date,
      status,
    } = req.body;
    const rawOpeningTime =
      req.body.opening_time !== undefined ? req.body.opening_time : req.body.openning_time;

    const companyId = parsePositiveInt(company_id);
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: "Valid company_id is required",
      });
    }

    const transportId = parsePositiveInt(transport_id);
    if (!transportId) {
      return res.status(400).json({
        success: false,
        message: "Valid transport_id is required",
      });
    }

    const driverResult = parseNullablePositiveInt(driver_id);
    if (driverResult.error) {
      return res.status(400).json({
        success: false,
        message: "Valid driver_id is required",
      });
    }
    const driverId = driverResult.provided ? driverResult.value : null;

    const openTimeResult = normalizeTimeField(rawOpeningTime);
    if (openTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid opening_time format. Expected HH:MM or HH:MM:SS (24-hour)",
      });
    }

    const closeTimeResult = normalizeTimeField(close_time);
    if (closeTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid close_time format. Expected HH:MM or HH:MM:SS (24-hour)",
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

    if (statusResult.value === 1 && endDate && endDate < getTodayDateOnly()) {
      return res.status(400).json({
        success: false,
        message: "end_date cannot be in the past for an active fixed booking",
      });
    }

    const [company, vehicle, driver] = await Promise.all([
      Company.findByPk(companyId),
      VehicleInfo.findByPk(transportId),
      driverId ? Driver.findByPk(driverId) : Promise.resolve(null),
    ]);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: `Company with ID ${companyId} not found`,
      });
    }

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: `Vehicle with ID ${transportId} not found`,
      });
    }

    if (Number(vehicle.insourcing) !== 1) {
      return res.status(400).json({
        success: false,
        message:
          "Outsourcing vehicles cannot be used for fixed bookings. Only insourcing vehicles are allowed.",
      });
    }

    if (driverId && !driver) {
      return res.status(404).json({
        success: false,
        message: `Driver with ID ${driverId} not found`,
      });
    }

    if (statusResult.value === 1) {
      const vehicleConflict = await checkVehicleConflict(transportId, {
        targetMode: "fixed",
        startDate,
        endDate,
      });
      if (vehicleConflict) {
        return res.status(409).json({
          success: false,
          message: vehicleConflict.message,
        });
      }

      if (driverId) {
        const driverConflict = await checkDriverConflict(driverId, {
          targetMode: "fixed",
          startDate,
          endDate,
        });
        if (driverConflict) {
          return res.status(409).json({
            success: false,
            message: driverConflict.message,
          });
        }
      }
    }

    const now = new Date();
    const created = await CompanyReserveCars.create({
      company_id: companyId,
      transport_id: transportId,
      driver_id: driverId,
      opening_time: openTimeResult.provided ? openTimeResult.value : null,
      close_time: closeTimeResult.provided ? closeTimeResult.value : null,
      start_date: startDate,
      end_date: endDate,
      status: statusResult.value,
      created_at: now,
      updated_at: now,
    });

    const fullRecord = await CompanyReserveCars.findByPk(created.id, {
      include: includeRelations,
    });

    return res.status(201).json({
      success: true,
      message: "Fixed booking created successfully",
      data: fullRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Create CompanyReserveCar Error:",
      "Failed to create fixed booking",
      error
    );
  }
};

// 2. Get all company reserved cars (supports ?company_id=&transport_id=&driver_id=&status=&active_on=&current=&search=)
exports.getAllCompanyReserveCars = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();
    await deactivateExpiredCompanyReserves();

    const { company_id, transport_id, driver_id, status, search } = req.query;
    const where = {};

    if (company_id !== undefined && company_id !== "") {
      const companyId = parsePositiveInt(company_id);
      if (!companyId) {
        return res.status(400).json({
          success: false,
          message: "Invalid company_id filter",
        });
      }
      where.company_id = companyId;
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

    const activeDateFilter = resolveActiveDateFilter(req.query);
    if (activeDateFilter.error) {
      return res.status(400).json({
        success: false,
        message: activeDateFilter.error,
      });
    }
    if (activeDateFilter.filterDate) {
      where[Op.and] = [
        { [Op.or]: [{ start_date: null }, { start_date: { [Op.lte]: activeDateFilter.filterDate } }] },
        { [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: activeDateFilter.filterDate } }] },
      ];
    }

    const includes = includeRelations.map((inc) => {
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

    const records = await CompanyReserveCars.findAll({
      where,
      include: includes,
      order: [["id", "DESC"]],
    });

    const formattedRecords = records.map(formatReserveWithEffectiveDriver);

    return res.status(200).json({
      success: true,
      message: "Fixed bookings fetched successfully",
      total: formattedRecords.length,
      data: formattedRecords,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get All CompanyReserveCars Error:",
      "Failed to fetch fixed bookings",
      error
    );
  }
};

// 3. Get reserved cars for a specific company
exports.getCompanyReserveCarsByCompanyId = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();
    await deactivateExpiredCompanyReserves();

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

    const where = { company_id: companyId };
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

    const activeDateFilter = resolveActiveDateFilter(req.query);
    if (activeDateFilter.error) {
      return res.status(400).json({
        success: false,
        message: activeDateFilter.error,
      });
    }
    if (activeDateFilter.filterDate) {
      where[Op.and] = [
        { [Op.or]: [{ start_date: null }, { start_date: { [Op.lte]: activeDateFilter.filterDate } }] },
        { [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: activeDateFilter.filterDate } }] },
      ];
    }

    const records = await CompanyReserveCars.findAll({
      where,
      include: includeRelations,
      order: [["id", "DESC"]],
    });

    const formattedRecords = records.map(formatReserveWithEffectiveDriver);

    return res.status(200).json({
      success: true,
      message: "Company fixed bookings fetched successfully",
      total: formattedRecords.length,
      data: formattedRecords,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyReserveCars By Company Error:",
      "Failed to fetch company fixed bookings",
      error
    );
  }
};

// 4. Get single company reserved car by ID
exports.getCompanyReserveCarById = async (req, res) => {
  try {
    await deactivateExpiredReplaceDrivers();
    await deactivateExpiredCompanyReserves();

    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyReserveCars.findByPk(id, {
      include: includeRelations,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Fixed booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Fixed booking fetched successfully",
      data: formatReserveWithEffectiveDriver(record),
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyReserveCar By ID Error:",
      "Failed to fetch fixed booking",
      error
    );
  }
};

// 5. Update company reserved car by ID
exports.updateCompanyReserveCar = async (req, res) => {
  try {
    await deactivateExpiredCompanyReserves();

    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyReserveCars.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Fixed booking not found",
      });
    }

    const {
      company_id,
      transport_id,
      driver_id,
      close_time,
      start_date,
      end_date,
      status,
    } = req.body;
    const rawOpeningTime =
      req.body.opening_time !== undefined ? req.body.opening_time : req.body.openning_time;

    let nextCompanyId = record.company_id;
    if (company_id !== undefined) {
      const parsedCompanyId = parsePositiveInt(company_id);
      if (!parsedCompanyId) {
        return res.status(400).json({
          success: false,
          message: "Valid company_id is required",
        });
      }
      const company = await Company.findByPk(parsedCompanyId);
      if (!company) {
        return res.status(404).json({
          success: false,
          message: `Company with ID ${parsedCompanyId} not found`,
        });
      }
      nextCompanyId = parsedCompanyId;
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
      const vehicle = await VehicleInfo.findByPk(parsedTransportId);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: `Vehicle with ID ${parsedTransportId} not found`,
        });
      }
      if (Number(vehicle.insourcing) !== 1) {
        return res.status(400).json({
          success: false,
          message:
            "Outsourcing vehicles cannot be used for fixed bookings. Only insourcing vehicles are allowed.",
        });
      }
      nextTransportId = parsedTransportId;
    }

    const driverResult = parseNullablePositiveInt(driver_id);
    if (driverResult.error) {
      return res.status(400).json({
        success: false,
        message: "Valid driver_id is required",
      });
    }
    let nextDriverId = record.driver_id;
    if (driverResult.provided) {
      if (driverResult.value) {
        const driver = await Driver.findByPk(driverResult.value);
        if (!driver) {
          return res.status(404).json({
            success: false,
            message: `Driver with ID ${driverResult.value} not found`,
          });
        }
      }
      nextDriverId = driverResult.value;
    }

    const openTimeResult = normalizeTimeField(rawOpeningTime);
    if (openTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid opening_time format. Expected HH:MM or HH:MM:SS (24-hour)",
      });
    }

    const closeTimeResult = normalizeTimeField(close_time);
    if (closeTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid close_time format. Expected HH:MM or HH:MM:SS (24-hour)",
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

    if (statusResult.value === 1 && nextEndDate && nextEndDate < getTodayDateOnly()) {
      return res.status(400).json({
        success: false,
        message: "end_date cannot be in the past for an active fixed booking",
      });
    }

    if (statusResult.value === 1) {
      const assignedVehicle = await VehicleInfo.findByPk(nextTransportId);
      if (!assignedVehicle) {
        return res.status(404).json({
          success: false,
          message: `Vehicle with ID ${nextTransportId} not found`,
        });
      }
      if (Number(assignedVehicle.insourcing) !== 1) {
        return res.status(400).json({
          success: false,
          message:
            "Outsourcing vehicles cannot be used for fixed bookings. Only insourcing vehicles are allowed.",
        });
      }

      const vehicleConflict = await checkVehicleConflict(nextTransportId, {
        targetMode: "fixed",
        excludeReserveId: id,
        startDate: nextStartDate,
        endDate: nextEndDate,
      });
      if (vehicleConflict) {
        return res.status(409).json({
          success: false,
          message: vehicleConflict.message,
        });
      }

      if (nextDriverId) {
        const driverConflict = await checkDriverConflict(nextDriverId, {
          targetMode: "fixed",
          excludeReserveId: id,
          startDate: nextStartDate,
          endDate: nextEndDate,
        });
        if (driverConflict) {
          return res.status(409).json({
            success: false,
            message: driverConflict.message,
          });
        }
      }
    }

    await record.update({
      company_id: nextCompanyId,
      transport_id: nextTransportId,
      driver_id: nextDriverId,
      opening_time: openTimeResult.provided ? openTimeResult.value : record.opening_time,
      close_time: closeTimeResult.provided ? closeTimeResult.value : record.close_time,
      start_date: nextStartDate,
      end_date: nextEndDate,
      status: statusResult.value,
      updated_at: new Date(),
    });

    const updatedRecord = await CompanyReserveCars.findByPk(id, {
      include: includeRelations,
    });

    return res.status(200).json({
      success: true,
      message: "Fixed booking updated successfully",
      data: updatedRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Update CompanyReserveCar Error:",
      "Failed to update fixed booking",
      error
    );
  }
};

// 6. Toggle status (Active 1 <-> Inactive 0)
exports.toggleCompanyReserveCarStatus = async (req, res) => {
  try {
    await deactivateExpiredCompanyReserves();

    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyReserveCars.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Fixed booking not found",
      });
    }

    const newStatus = Number(record.status) === 1 ? 0 : 1;

    if (newStatus === 1) {
      const vehicle = await VehicleInfo.findByPk(record.transport_id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: `Vehicle with ID ${record.transport_id} not found`,
        });
      }
      if (Number(vehicle.insourcing) !== 1) {
        return res.status(400).json({
          success: false,
          message:
            "Outsourcing vehicles cannot be used for fixed bookings. Only insourcing vehicles are allowed.",
        });
      }

      if (record.end_date && record.end_date < getTodayDateOnly()) {
        return res.status(400).json({
          success: false,
          message:
            "Cannot activate a fixed booking whose end_date has already passed. Please update end_date first.",
        });
      }

      const vehicleConflict = await checkVehicleConflict(record.transport_id, {
        targetMode: "fixed",
        excludeReserveId: id,
        startDate: record.start_date,
        endDate: record.end_date,
      });
      if (vehicleConflict) {
        return res.status(409).json({
          success: false,
          message: vehicleConflict.message,
        });
      }

      if (record.driver_id) {
        const driverConflict = await checkDriverConflict(record.driver_id, {
          targetMode: "fixed",
          excludeReserveId: id,
          startDate: record.start_date,
          endDate: record.end_date,
        });
        if (driverConflict) {
          return res.status(409).json({
            success: false,
            message: driverConflict.message,
          });
        }
      }
    }

    await record.update({
      status: newStatus,
      updated_at: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Fixed booking status updated successfully",
      data: {
        id: record.id,
        status: newStatus,
        updated_at: record.updated_at,
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Toggle CompanyReserveCar Status Error:",
      "Failed to toggle fixed booking status",
      error
    );
  }
};

// 7. Delete company reserved car by ID
exports.deleteCompanyReserveCar = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyReserveCars.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Fixed booking not found",
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: "Fixed booking deleted successfully",
    });
  } catch (error) {
    return sendServerError(
      res,
      "Delete CompanyReserveCar Error:",
      "Failed to delete fixed booking",
      error
    );
  }
};
