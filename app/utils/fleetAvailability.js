const { Op } = require("sequelize");
const BookingDetails = require("../models/booking_details.model");
const BookingAssignTransport = require("../models/booking_assign_transport.model");
const DriverAssign = require("../models/driver_assign.model");
const CompanyReserveCars = require("../models/company_reserve_cars.model");
const ReplaceCar = require("../models/replace_car.model");
const ReplaceDriver = require("../models/replace_driver.model");

const getTodayDateOnly = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
};

const buildDateRangeOverlapWhere = ({
  startDate = null,
  endDate = null,
  includeUpcoming = false,
} = {}) => {
  const today = getTodayDateOnly();
  const clauses = [];

  if (startDate && endDate) {
    clauses.push({
      [Op.or]: [{ start_date: null }, { start_date: { [Op.lte]: endDate } }],
    });
    clauses.push({
      [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: startDate } }],
    });
  } else if (startDate) {
    clauses.push({
      [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: startDate } }],
    });
  } else if (endDate) {
    clauses.push({
      [Op.or]: [{ start_date: null }, { start_date: { [Op.lte]: endDate } }],
    });
    clauses.push({
      [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: today } }],
    });
  } else if (includeUpcoming) {
    // Open-ended reservation starting now ([today, infinity)) conflicts with any active or upcoming reservation
    clauses.push({
      [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: today } }],
    });
  } else {
    clauses.push({
      [Op.or]: [{ start_date: null }, { start_date: { [Op.lte]: today } }],
    });
    clauses.push({
      [Op.or]: [{ end_date: null }, { end_date: { [Op.gte]: today } }],
    });
  }

  return clauses;
};

const buildReplaceCarOverlapWhere = buildDateRangeOverlapWhere;

/**
 * Automatically deactivate fixed bookings whose end_date has passed (end_date < today),
 * along with any active replacement car records linked to those expired bookings.
 */
const deactivateExpiredCompanyReserves = async ({ transaction = null } = {}) => {
  const today = getTodayDateOnly();
  const expiredRows = await CompanyReserveCars.findAll({
    attributes: ["id"],
    where: {
      status: 1,
      end_date: {
        [Op.ne]: null,
        [Op.lt]: today,
      },
    },
    raw: true,
    transaction,
  });

  if (expiredRows.length === 0) {
    return { expiredCount: 0, expiredIds: [] };
  }

  const expiredIds = expiredRows.map((row) => row.id);
  const now = new Date();

  await CompanyReserveCars.update(
    { status: 0, updated_at: now },
    {
      where: { id: { [Op.in]: expiredIds }, status: 1 },
      transaction,
    }
  );

  await ReplaceCar.update(
    { status: 0, updated_at: now },
    {
      where: { company_reserve_id: { [Op.in]: expiredIds }, status: 1 },
      transaction,
    }
  );

  await ReplaceDriver.update(
    { status: 0, updated_at: now },
    {
      where: { company_reserve_id: { [Op.in]: expiredIds }, status: 1 },
      transaction,
    }
  );

  return { expiredCount: expiredIds.length, expiredIds };
};

/**
 * Fetch vehicle IDs currently booked in On-Demand Bookings, Fixed Bookings, and active Replacement Cars.
 */
const getBookedVehicleIds = async ({
  excludeBookingId = null,
  excludeReserveId = null,
  excludeReplaceCarId = null,
  startDate = null,
  endDate = null,
  includeUpcomingFixed = false,
  transaction = null,
} = {}) => {
  await deactivateExpiredCompanyReserves({ transaction });

  const demandWhere = {
    transport_id: { [Op.gt]: 0 },
    status: 1,
  };
  if (excludeBookingId) {
    demandWhere.booking_id = { [Op.ne]: Number(excludeBookingId) };
  }

  const fixedWhere = {
    transport_id: { [Op.gt]: 0 },
    status: 1,
    [Op.and]: buildDateRangeOverlapWhere({
      startDate,
      endDate,
      includeUpcoming: includeUpcomingFixed,
    }),
  };
  if (excludeReserveId) {
    fixedWhere.id = { [Op.ne]: Number(excludeReserveId) };
  }

  const replaceWhere = {
    transport_id: { [Op.gt]: 0 },
    status: 1,
    [Op.and]: buildDateRangeOverlapWhere({
      startDate,
      endDate,
      includeUpcoming: includeUpcomingFixed,
    }),
  };
  if (excludeReplaceCarId) {
    replaceWhere.id = { [Op.ne]: Number(excludeReplaceCarId) };
  }

  const [demandRows, fixedRows, replaceRows] = await Promise.all([
    BookingAssignTransport.findAll({
      attributes: ["transport_id", "booking_id"],
      where: demandWhere,
      include: [
        {
          model: BookingDetails,
          as: "booking",
          attributes: [],
          required: true,
          where: { status: { [Op.ne]: 0 } },
        },
      ],
      raw: true,
      transaction,
    }),
    CompanyReserveCars.findAll({
      attributes: ["transport_id", "id"],
      where: fixedWhere,
      raw: true,
      transaction,
    }),
    ReplaceCar.findAll({
      attributes: ["transport_id", "id"],
      where: replaceWhere,
      raw: true,
      transaction,
    }),
  ]);

  const demandVehicleIds = [
    ...new Set(demandRows.map((r) => Number(r.transport_id)).filter((id) => id > 0)),
  ];
  const fixedVehicleIds = [
    ...new Set(fixedRows.map((r) => Number(r.transport_id)).filter((id) => id > 0)),
  ];
  const replaceVehicleIds = [
    ...new Set(replaceRows.map((r) => Number(r.transport_id)).filter((id) => id > 0)),
  ];
  const allBookedVehicleIds = [
    ...new Set([...demandVehicleIds, ...fixedVehicleIds, ...replaceVehicleIds]),
  ];

  return {
    demandVehicleIds,
    fixedVehicleIds,
    replaceVehicleIds,
    allBookedVehicleIds,
  };
};

/**
 * Automatically deactivate any active ReplaceDriver records whose end_date has passed (< today).
 * Once deactivated, the original fixed booking driver becomes the active driver again.
 */
const deactivateExpiredReplaceDrivers = async ({ transaction = null } = {}) => {
  const today = getTodayDateOnly();
  const [updatedCount] = await ReplaceDriver.update(
    {
      status: 0,
      updated_at: new Date(),
    },
    {
      where: {
        status: 1,
        end_date: {
          [Op.ne]: null,
          [Op.lt]: today,
        },
      },
      transaction,
    }
  );
  return updatedCount;
};

/**
 * Resolve the effective driver for a fixed booking on a given date.
 * Falls back to the original fixed booking driver if no active replacement covers targetDate.
 */
const resolveEffectiveDriver = (companyReserve, targetDate = getTodayDateOnly()) => {
  const plain =
    companyReserve && typeof companyReserve.toJSON === "function"
      ? companyReserve.toJSON()
      : { ...companyReserve };

  const replaceDrivers = Array.isArray(plain.replaceDrivers)
    ? [...plain.replaceDrivers].sort((a, b) => Number(b.id) - Number(a.id))
    : [];
  const activeReplacement =
    replaceDrivers.find((rd) => {
      if (Number(rd.status) !== 1) return false;
      const startsOk = !rd.start_date || rd.start_date <= targetDate;
      const endsOk = !rd.end_date || rd.end_date >= targetDate;
      return startsOk && endsOk;
    }) || null;

  return {
    original_driver: plain.driver || null,
    effective_driver: activeReplacement && activeReplacement.driver ? activeReplacement.driver : plain.driver || null,
    is_driver_replaced: Boolean(activeReplacement),
    active_replace_driver: activeReplacement,
  };
};

/**
 * Fetch driver IDs currently booked in On-Demand Bookings, Fixed Bookings, and active Replacement Drivers.
 */
const getBookedDriverIds = async ({
  excludeBookingId = null,
  excludeAssignTransportId = null,
  excludeDriverAssignId = null,
  excludeReserveId = null,
  excludeReplaceDriverId = null,
  startDate = null,
  endDate = null,
  includeUpcomingFixed = false,
  transaction = null,
} = {}) => {
  await Promise.all([
    deactivateExpiredCompanyReserves({ transaction }),
    deactivateExpiredReplaceDrivers({ transaction }),
  ]);

  const demandWhere = {
    driver_id: { [Op.gt]: 0 },
    status: 1,
  };
  if (excludeBookingId) {
    demandWhere.booking_id = { [Op.ne]: Number(excludeBookingId) };
  }
  if (excludeAssignTransportId) {
    demandWhere.assign_transport_id = { [Op.ne]: Number(excludeAssignTransportId) };
  }
  if (excludeDriverAssignId) {
    demandWhere.id = { [Op.ne]: Number(excludeDriverAssignId) };
  }

  const fixedWhere = {
    driver_id: { [Op.gt]: 0 },
    status: 1,
    [Op.and]: buildDateRangeOverlapWhere({
      startDate,
      endDate,
      includeUpcoming: includeUpcomingFixed,
    }),
  };
  if (excludeReserveId) {
    fixedWhere.id = { [Op.ne]: Number(excludeReserveId) };
  }

  const replaceDriverWhere = {
    driver_id: { [Op.gt]: 0 },
    status: 1,
    [Op.and]: buildReplaceCarOverlapWhere({ startDate, endDate }),
  };
  if (excludeReplaceDriverId) {
    replaceDriverWhere.id = { [Op.ne]: Number(excludeReplaceDriverId) };
  }

  const [demandRows, fixedRows, replaceDriverRows] = await Promise.all([
    DriverAssign.findAll({
      attributes: ["driver_id"],
      where: demandWhere,
      include: [
        {
          model: BookingDetails,
          as: "booking",
          attributes: [],
          required: true,
          where: { status: { [Op.ne]: 0 } },
        },
      ],
      raw: true,
      transaction,
    }),
    CompanyReserveCars.findAll({
      attributes: ["driver_id"],
      where: fixedWhere,
      raw: true,
      transaction,
    }),
    ReplaceDriver.findAll({
      attributes: ["driver_id", "id"],
      where: replaceDriverWhere,
      raw: true,
      transaction,
    }),
  ]);

  const demandDriverIds = [
    ...new Set(demandRows.map((r) => Number(r.driver_id)).filter((id) => id > 0)),
  ];
  const fixedDriverIds = [
    ...new Set(fixedRows.map((r) => Number(r.driver_id)).filter((id) => id > 0)),
  ];
  const replaceDriverIds = [
    ...new Set(replaceDriverRows.map((r) => Number(r.driver_id)).filter((id) => id > 0)),
  ];
  const allBookedDriverIds = [
    ...new Set([...demandDriverIds, ...fixedDriverIds, ...replaceDriverIds]),
  ];

  return {
    demandDriverIds,
    fixedDriverIds,
    replaceDriverIds,
    allBookedDriverIds,
  };
};

/**
 * Check if a vehicle is already booked in Fixed Booking, On-Demand Booking, or active Replacement Car.
 * Returns null if available, or an object { conflictSource, message }.
 */
const checkVehicleConflict = async (
  transportId,
  {
    targetMode = "demand", // "demand" | "fixed" | "replace"
    excludeBookingId = null,
    excludeReserveId = null,
    excludeReplaceCarId = null,
    startDate = null,
    endDate = null,
    transaction = null,
  } = {}
) => {
  const numericId = Number(transportId);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  await deactivateExpiredCompanyReserves({ transaction });

  const includeUpcoming = targetMode === "fixed" && !startDate && !endDate;

  const fixedWhere = {
    transport_id: numericId,
    status: 1,
    [Op.and]: buildDateRangeOverlapWhere({ startDate, endDate, includeUpcoming }),
  };
  if (excludeReserveId) {
    fixedWhere.id = { [Op.ne]: Number(excludeReserveId) };
  }

  const fixedBooking = await CompanyReserveCars.findOne({
    where: fixedWhere,
    transaction,
  });

  if (fixedBooking) {
    let message = "This vehicle is already reserved in another active fixed booking";
    if (targetMode === "demand") {
      message = "This vehicle is already booked in a fixed booking and cannot be used for on-demand booking";
    } else if (targetMode === "replace") {
      message = "This vehicle is already reserved in an active fixed booking and cannot be used as a replacement car";
    }
    return {
      conflictSource: "fixed",
      message,
    };
  }

  const demandWhere = { transport_id: numericId, status: 1 };
  if (excludeBookingId) {
    demandWhere.booking_id = { [Op.ne]: Number(excludeBookingId) };
  }

  const demandBooking = await BookingAssignTransport.findOne({
    where: demandWhere,
    include: [
      {
        model: BookingDetails,
        as: "booking",
        attributes: ["id", "booking_id", "status"],
        required: true,
        where: { status: { [Op.ne]: 0 } },
      },
    ],
    transaction,
  });

  if (demandBooking) {
    let message = "This vehicle is already allotted to another active on-demand booking";
    if (targetMode === "fixed") {
      message = "This vehicle is already booked in an on-demand booking and cannot be used for fixed booking";
    } else if (targetMode === "replace") {
      message = "This vehicle is already booked in an active on-demand booking and cannot be used as a replacement car";
    }
    return {
      conflictSource: "demand",
      message,
    };
  }

  const replaceWhere = {
    transport_id: numericId,
    status: 1,
    [Op.and]: buildDateRangeOverlapWhere({ startDate, endDate, includeUpcoming }),
  };
  if (excludeReplaceCarId) {
    replaceWhere.id = { [Op.ne]: Number(excludeReplaceCarId) };
  }

  const activeReplacement = await ReplaceCar.findOne({
    where: replaceWhere,
    transaction,
  });

  if (activeReplacement) {
    let message = "This vehicle is currently assigned as an active replacement car";
    if (targetMode === "replace") {
      message = "This vehicle is already assigned as a replacement car during the selected date range";
    } else if (targetMode === "fixed") {
      message = "This vehicle is currently assigned as a replacement car and cannot be used for fixed booking";
    } else if (targetMode === "demand") {
      message = "This vehicle is currently assigned as a replacement car and cannot be used for on-demand booking";
    }
    return {
      conflictSource: "replace",
      message,
    };
  }

  return null;
};

/**
 * Check if a driver is already assigned in Fixed Booking, On-Demand Booking, or active Replacement Driver.
 * Returns null if available, or an object { conflictSource, message }.
 */
const checkDriverConflict = async (
  driverId,
  {
    targetMode = "demand", // "demand" | "fixed" | "replace"
    excludeAssignTransportId = null,
    excludeDriverAssignId = null,
    excludeReserveId = null,
    excludeReplaceDriverId = null,
    startDate = null,
    endDate = null,
    transaction = null,
  } = {}
) => {
  const numericId = Number(driverId);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  await deactivateExpiredCompanyReserves({ transaction });

  const includeUpcoming = targetMode === "fixed" && !startDate && !endDate;

  const fixedWhere = {
    driver_id: numericId,
    status: 1,
    [Op.and]: buildDateRangeOverlapWhere({ startDate, endDate, includeUpcoming }),
  };
  if (excludeReserveId) {
    fixedWhere.id = { [Op.ne]: Number(excludeReserveId) };
  }

  const fixedBooking = await CompanyReserveCars.findOne({
    where: fixedWhere,
    transaction,
  });

  if (fixedBooking) {
    let message = "This driver is already assigned to another active fixed booking";
    if (targetMode === "demand") {
      message = "This driver is already assigned to a fixed booking and cannot be used for on-demand booking";
    } else if (targetMode === "replace") {
      message = "This driver is already assigned to an active fixed booking and cannot be used as a replacement driver";
    }
    return {
      conflictSource: "fixed",
      message,
    };
  }

  const demandWhere = { driver_id: numericId, status: 1 };
  if (excludeAssignTransportId) {
    demandWhere.assign_transport_id = { [Op.ne]: Number(excludeAssignTransportId) };
  }
  if (excludeDriverAssignId) {
    demandWhere.id = { [Op.ne]: Number(excludeDriverAssignId) };
  }

  const demandBooking = await DriverAssign.findOne({
    where: demandWhere,
    include: [
      {
        model: BookingDetails,
        as: "booking",
        attributes: ["id", "booking_id", "status"],
        required: true,
        where: { status: { [Op.ne]: 0 } },
      },
    ],
    transaction,
  });

  if (demandBooking) {
    let message = "This driver is already assigned to another on-demand booking";
    if (targetMode === "fixed") {
      message = "This driver is already assigned to an on-demand booking and cannot be used for fixed booking";
    } else if (targetMode === "replace") {
      message = "This driver is already assigned to an active on-demand booking and cannot be used as a replacement driver";
    }
    return {
      conflictSource: "demand",
      message,
    };
  }

  const replaceWhere = {
    driver_id: numericId,
    status: 1,
    [Op.and]: buildReplaceCarOverlapWhere({ startDate, endDate }),
  };
  if (excludeReplaceDriverId) {
    replaceWhere.id = { [Op.ne]: Number(excludeReplaceDriverId) };
  }

  const activeReplacement = await ReplaceDriver.findOne({
    where: replaceWhere,
    transaction,
  });

  if (activeReplacement) {
    let message = "This driver is currently assigned as an active replacement driver";
    if (targetMode === "replace") {
      message = "This driver is already assigned as a replacement driver during the selected date range";
    } else if (targetMode === "fixed") {
      message = "This driver is currently assigned as a replacement driver and cannot be used for fixed booking";
    } else if (targetMode === "demand") {
      message = "This driver is currently assigned as a replacement driver and cannot be used for on-demand booking";
    }
    return {
      conflictSource: "replace",
      message,
    };
  }

  return null;
};

/**
 * Deactivate any active replacement records for the same fixed booking whose date range overlaps
 * with the newly created/activated replacement, so a newer replacement supersedes the previous one.
 */
const supersedeOverlappingReplacements = async ({
  model,
  companyReserveId,
  startDate = null,
  endDate = null,
  excludeId = null,
  transaction = null,
}) => {
  const where = {
    company_reserve_id: Number(companyReserveId),
    status: 1,
    [Op.and]: buildDateRangeOverlapWhere({
      startDate,
      endDate,
      includeUpcoming: !startDate && !endDate,
    }),
  };
  if (excludeId) {
    where.id = { [Op.ne]: Number(excludeId) };
  }

  const [supersededCount] = await model.update(
    {
      status: 0,
      updated_at: new Date(),
    },
    {
      where,
      transaction,
    }
  );

  return supersededCount;
};

module.exports = {
  getTodayDateOnly,
  buildDateRangeOverlapWhere,
  buildReplaceCarOverlapWhere,
  deactivateExpiredReplaceDrivers,
  resolveEffectiveDriver,
  deactivateExpiredCompanyReserves,
  supersedeOverlappingReplacements,
  getBookedVehicleIds,
  getBookedDriverIds,
  checkVehicleConflict,
  checkDriverConflict,
};
