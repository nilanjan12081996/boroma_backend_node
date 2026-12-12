const { Op } = require("sequelize");
const BookingDetails = require("../models/booking_details.model");
const BookingAssignTransport = require("../models/booking_assign_transport.model");
const DriverAssign = require("../models/driver_assign.model");
const CompanyReserveCars = require("../models/company_reserve_cars.model");
const ReplaceCar = require("../models/replace_car.model");

const getTodayDateOnly = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const buildReplaceCarOverlapWhere = ({ startDate = null, endDate = null } = {}) => {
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

/**
 * Fetch vehicle IDs currently booked in On-Demand Bookings, Fixed Bookings, and active Replacement Cars.
 */
const getBookedVehicleIds = async ({
  excludeBookingId = null,
  excludeReserveId = null,
  excludeReplaceCarId = null,
  startDate = null,
  endDate = null,
  transaction = null,
} = {}) => {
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
  };
  if (excludeReserveId) {
    fixedWhere.id = { [Op.ne]: Number(excludeReserveId) };
  }

  const replaceWhere = {
    transport_id: { [Op.gt]: 0 },
    status: 1,
    [Op.and]: buildReplaceCarOverlapWhere({ startDate, endDate }),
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
 * Fetch driver IDs currently booked in On-Demand Bookings and Fixed Bookings.
 */
const getBookedDriverIds = async ({
  excludeBookingId = null,
  excludeAssignTransportId = null,
  excludeDriverAssignId = null,
  excludeReserveId = null,
  transaction = null,
} = {}) => {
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
  };
  if (excludeReserveId) {
    fixedWhere.id = { [Op.ne]: Number(excludeReserveId) };
  }

  const [demandRows, fixedRows] = await Promise.all([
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
  ]);

  const demandDriverIds = [
    ...new Set(demandRows.map((r) => Number(r.driver_id)).filter((id) => id > 0)),
  ];
  const fixedDriverIds = [
    ...new Set(fixedRows.map((r) => Number(r.driver_id)).filter((id) => id > 0)),
  ];
  const allBookedDriverIds = [...new Set([...demandDriverIds, ...fixedDriverIds])];

  return {
    demandDriverIds,
    fixedDriverIds,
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

  const fixedWhere = { transport_id: numericId, status: 1 };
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
    [Op.and]: buildReplaceCarOverlapWhere({ startDate, endDate }),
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
 * Check if a driver is already assigned in Fixed Booking or On-Demand Booking.
 * Returns null if available, or an object { conflictSource, message }.
 */
const checkDriverConflict = async (
  driverId,
  {
    targetMode = "demand", // "demand" | "fixed"
    excludeAssignTransportId = null,
    excludeDriverAssignId = null,
    excludeReserveId = null,
    transaction = null,
  } = {}
) => {
  const numericId = Number(driverId);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  const fixedWhere = { driver_id: numericId, status: 1 };
  if (excludeReserveId) {
    fixedWhere.id = { [Op.ne]: Number(excludeReserveId) };
  }

  const fixedBooking = await CompanyReserveCars.findOne({
    where: fixedWhere,
    transaction,
  });

  if (fixedBooking) {
    return {
      conflictSource: "fixed",
      message:
        targetMode === "demand"
          ? "This driver is already assigned to a fixed booking and cannot be used for on-demand booking"
          : "This driver is already assigned to another active fixed booking",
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
    return {
      conflictSource: "demand",
      message:
        targetMode === "fixed"
          ? "This driver is already assigned to an on-demand booking and cannot be used for fixed booking"
          : "This driver is already assigned to another on-demand booking",
    };
  }

  return null;
};

module.exports = {
  getTodayDateOnly,
  buildReplaceCarOverlapWhere,
  getBookedVehicleIds,
  getBookedDriverIds,
  checkVehicleConflict,
  checkDriverConflict,
};
