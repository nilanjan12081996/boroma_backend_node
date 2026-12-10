const { Op } = require("sequelize");
const BookingDetails = require("../models/booking_details.model");
const BookingAssignTransport = require("../models/booking_assign_transport.model");
const DriverAssign = require("../models/driver_assign.model");
const CompanyReserveCars = require("../models/company_reserve_cars.model");

/**
 * Fetch vehicle IDs currently booked in On-Demand Bookings and Fixed Bookings.
 */
const getBookedVehicleIds = async ({
  excludeBookingId = null,
  excludeReserveId = null,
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

  const [demandRows, fixedRows] = await Promise.all([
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
  ]);

  const demandVehicleIds = [
    ...new Set(demandRows.map((r) => Number(r.transport_id)).filter((id) => id > 0)),
  ];
  const fixedVehicleIds = [
    ...new Set(fixedRows.map((r) => Number(r.transport_id)).filter((id) => id > 0)),
  ];
  const allBookedVehicleIds = [...new Set([...demandVehicleIds, ...fixedVehicleIds])];

  return {
    demandVehicleIds,
    fixedVehicleIds,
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
 * Check if a vehicle is already booked in Fixed Booking or On-Demand Booking.
 * Returns null if available, or an object { conflictSource, message }.
 */
const checkVehicleConflict = async (
  transportId,
  {
    targetMode = "demand", // "demand" | "fixed"
    excludeBookingId = null,
    excludeReserveId = null,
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
    return {
      conflictSource: "fixed",
      message:
        targetMode === "demand"
          ? "This vehicle is already booked in a fixed booking and cannot be used for on-demand booking"
          : "This vehicle is already reserved in another active fixed booking",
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
    return {
      conflictSource: "demand",
      message:
        targetMode === "fixed"
          ? "This vehicle is already booked in an on-demand booking and cannot be used for fixed booking"
          : "This vehicle is already allotted to another active on-demand booking",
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
  getBookedVehicleIds,
  getBookedDriverIds,
  checkVehicleConflict,
  checkDriverConflict,
};
