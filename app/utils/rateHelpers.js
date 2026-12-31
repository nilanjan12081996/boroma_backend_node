const CompanyReserveCars = require("../models/company_reserve_cars.model");
const Company = require("../models/company.model");
const VehicleInfo = require("../models/vehicle_info.model");
const Driver = require("../models/driver.model");

const rateIncludeRelations = [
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
];

const parsePositiveInt = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const resolveBookingIdInput = (source = {}) =>
  source.booking_id !== undefined ? source.booking_id : source.company_reserve_id;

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

const normalizeTotalJson = (value) => {
  if (value === undefined) {
    return { provided: false };
  }
  if (value === null) {
    return { provided: true, value: null };
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return { provided: true, value: null };
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed !== null && typeof parsed !== "object") {
        return { provided: true, error: true };
      }
      return { provided: true, value: parsed };
    } catch {
      return { provided: true, error: true };
    }
  }
  if (typeof value === "object") {
    return { provided: true, value };
  }
  return { provided: true, error: true };
};

const buildReserveIncludes = (companyIdFilter = null) =>
  rateIncludeRelations.map((inc) => {
    if (inc.as === "companyReserve" && companyIdFilter) {
      return {
        ...inc,
        where: { company_id: companyIdFilter },
        required: true,
      };
    }
    return inc;
  });

const sendServerError = (res, logPrefix, message, error) => {
  console.error(logPrefix, error);
  return res.status(500).json({
    success: false,
    message,
    error: error.message,
  });
};

module.exports = {
  rateIncludeRelations,
  parsePositiveInt,
  resolveBookingIdInput,
  normalizeStatus,
  normalizeTotalJson,
  buildReserveIncludes,
  sendServerError,
};
