const { Op } = require("sequelize");
const CompanyBookingMonthRates = require("../../models/company_booking_month_rates.model");
const CompanyReserveCars = require("../../models/company_reserve_cars.model");
const Company = require("../../models/company.model");
const {
  rateIncludeRelations,
  parsePositiveInt,
  resolveBookingIdInput,
  normalizeStatus,
  normalizeTotalJson,
  buildReserveIncludes,
  sendServerError,
} = require("../../utils/rateHelpers");

const parseMonth = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num >= 1 && num <= 12 ? num : null;
};

const parseYear = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num >= 1900 && num <= 2100 ? num : null;
};

// 1. Create a fixed booking monthly rate record
exports.createCompanyBookingMonthRate = async (req, res) => {
  try {
    const rawBookingId = resolveBookingIdInput(req.body);
    const bookingId = parsePositiveInt(rawBookingId);
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Valid booking_id (fixed booking ID) is required",
      });
    }

    const month = parseMonth(req.body.month);
    if (!month) {
      return res.status(400).json({
        success: false,
        message: "Valid month (1 to 12) is required",
      });
    }

    const year = parseYear(req.body.year);
    if (!year) {
      return res.status(400).json({
        success: false,
        message: "Valid year (e.g. 2026) is required",
      });
    }

    const totalJsonResult = normalizeTotalJson(req.body.total_json);
    if (totalJsonResult.error) {
      return res.status(400).json({
        success: false,
        message: "total_json must be a valid JSON object or array",
      });
    }

    const statusResult = normalizeStatus(req.body.status, 1);
    if (statusResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Expected 1 (active) or 0 (inactive)",
      });
    }

    const fixedBooking = await CompanyReserveCars.findByPk(bookingId);
    if (!fixedBooking) {
      return res.status(404).json({
        success: false,
        message: `Fixed booking (company_reserve_cars) with ID ${bookingId} not found`,
      });
    }

    if (statusResult.value === 1) {
      const existingActive = await CompanyBookingMonthRates.findOne({
        where: {
          booking_id: bookingId,
          month,
          year,
          status: 1,
        },
      });
      if (existingActive) {
        return res.status(409).json({
          success: false,
          message: `An active monthly rate already exists for this fixed booking for ${month}/${year}`,
          data: existingActive,
        });
      }
    }

    const now = new Date();
    const created = await CompanyBookingMonthRates.create({
      booking_id: bookingId,
      month,
      year,
      total_json: totalJsonResult.provided ? totalJsonResult.value : null,
      status: statusResult.value,
      created_at: now,
      updated_at: now,
    });

    const fullRecord = await CompanyBookingMonthRates.findByPk(created.id, {
      include: rateIncludeRelations,
    });

    return res.status(201).json({
      success: true,
      message: "Company booking monthly rate created successfully",
      data: fullRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Create CompanyBookingMonthRate Error:",
      "Failed to create company booking monthly rate",
      error
    );
  }
};

// 2. Get all company booking monthly rates (supports ?booking_id=&company_reserve_id=&company_id=&month=&year=&status=)
exports.getAllCompanyBookingMonthRates = async (req, res) => {
  try {
    const rawBookingId = resolveBookingIdInput(req.query);
    const { company_id, month, year, status } = req.query;
    const where = {};

    if (rawBookingId !== undefined && rawBookingId !== "") {
      const bookingId = parsePositiveInt(rawBookingId);
      if (!bookingId) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking_id filter",
        });
      }
      where.booking_id = bookingId;
    }

    if (month !== undefined && month !== "") {
      const parsedMonth = parseMonth(month);
      if (!parsedMonth) {
        return res.status(400).json({
          success: false,
          message: "Invalid month filter. Expected 1 to 12",
        });
      }
      where.month = parsedMonth;
    }

    if (year !== undefined && year !== "") {
      const parsedYear = parseYear(year);
      if (!parsedYear) {
        return res.status(400).json({
          success: false,
          message: "Invalid year filter",
        });
      }
      where.year = parsedYear;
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

    const records = await CompanyBookingMonthRates.findAll({
      where,
      include: buildReserveIncludes(companyIdFilter),
      order: [
        ["year", "DESC"],
        ["month", "DESC"],
        ["id", "DESC"],
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Company booking monthly rates fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get All CompanyBookingMonthRates Error:",
      "Failed to fetch company booking monthly rates",
      error
    );
  }
};

// 3. Get monthly rates by fixed booking ID (booking_id -> company_reserve_cars.id)
exports.getCompanyBookingMonthRatesByBookingId = async (req, res) => {
  try {
    const bookingId = parsePositiveInt(req.params.booking_id);
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Valid booking_id is required",
      });
    }

    const fixedBooking = await CompanyReserveCars.findByPk(bookingId);
    if (!fixedBooking) {
      return res.status(404).json({
        success: false,
        message: `Fixed booking (company_reserve_cars) with ID ${bookingId} not found`,
      });
    }

    const where = { booking_id: bookingId };
    if (req.query.month !== undefined && req.query.month !== "") {
      const parsedMonth = parseMonth(req.query.month);
      if (!parsedMonth) {
        return res.status(400).json({
          success: false,
          message: "Invalid month filter. Expected 1 to 12",
        });
      }
      where.month = parsedMonth;
    }

    if (req.query.year !== undefined && req.query.year !== "") {
      const parsedYear = parseYear(req.query.year);
      if (!parsedYear) {
        return res.status(400).json({
          success: false,
          message: "Invalid year filter",
        });
      }
      where.year = parsedYear;
    }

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

    const records = await CompanyBookingMonthRates.findAll({
      where,
      include: rateIncludeRelations,
      order: [
        ["year", "DESC"],
        ["month", "DESC"],
        ["id", "DESC"],
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Fixed booking monthly rates fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyBookingMonthRates By Booking ID Error:",
      "Failed to fetch fixed booking monthly rates",
      error
    );
  }
};

// 4. Get monthly rates by company ID
exports.getCompanyBookingMonthRatesByCompanyId = async (req, res) => {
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
    if (req.query.month !== undefined && req.query.month !== "") {
      const parsedMonth = parseMonth(req.query.month);
      if (!parsedMonth) {
        return res.status(400).json({
          success: false,
          message: "Invalid month filter. Expected 1 to 12",
        });
      }
      where.month = parsedMonth;
    }

    if (req.query.year !== undefined && req.query.year !== "") {
      const parsedYear = parseYear(req.query.year);
      if (!parsedYear) {
        return res.status(400).json({
          success: false,
          message: "Invalid year filter",
        });
      }
      where.year = parsedYear;
    }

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

    const records = await CompanyBookingMonthRates.findAll({
      where,
      include: buildReserveIncludes(companyId),
      order: [
        ["year", "DESC"],
        ["month", "DESC"],
        ["id", "DESC"],
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Company booking monthly rates fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyBookingMonthRates By Company ID Error:",
      "Failed to fetch company booking monthly rates",
      error
    );
  }
};

// 5. Get single monthly rate by ID
exports.getCompanyBookingMonthRateById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingMonthRates.findByPk(id, {
      include: rateIncludeRelations,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking monthly rate not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Company booking monthly rate fetched successfully",
      data: record,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyBookingMonthRate By ID Error:",
      "Failed to fetch company booking monthly rate",
      error
    );
  }
};

// 6. Update company booking monthly rate by ID
exports.updateCompanyBookingMonthRate = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingMonthRates.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking monthly rate not found",
      });
    }

    const rawBookingId = resolveBookingIdInput(req.body);
    let nextBookingId = record.booking_id;
    if (rawBookingId !== undefined) {
      const parsedBookingId = parsePositiveInt(rawBookingId);
      if (!parsedBookingId) {
        return res.status(400).json({
          success: false,
          message: "Valid booking_id (fixed booking ID) is required",
        });
      }
      const fixedBooking = await CompanyReserveCars.findByPk(parsedBookingId);
      if (!fixedBooking) {
        return res.status(404).json({
          success: false,
          message: `Fixed booking (company_reserve_cars) with ID ${parsedBookingId} not found`,
        });
      }
      nextBookingId = parsedBookingId;
    }

    let nextMonth = record.month;
    if (req.body.month !== undefined) {
      const parsedMonth = parseMonth(req.body.month);
      if (!parsedMonth) {
        return res.status(400).json({
          success: false,
          message: "Valid month (1 to 12) is required",
        });
      }
      nextMonth = parsedMonth;
    }

    let nextYear = record.year;
    if (req.body.year !== undefined) {
      const parsedYear = parseYear(req.body.year);
      if (!parsedYear) {
        return res.status(400).json({
          success: false,
          message: "Valid year (e.g. 2026) is required",
        });
      }
      nextYear = parsedYear;
    }

    const totalJsonResult = normalizeTotalJson(req.body.total_json);
    if (totalJsonResult.error) {
      return res.status(400).json({
        success: false,
        message: "total_json must be a valid JSON object or array",
      });
    }

    const statusResult = normalizeStatus(req.body.status, record.status);
    if (statusResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Expected 1 (active) or 0 (inactive)",
      });
    }

    if (statusResult.value === 1) {
      const conflict = await CompanyBookingMonthRates.findOne({
        where: {
          booking_id: nextBookingId,
          month: nextMonth,
          year: nextYear,
          status: 1,
          id: { [Op.ne]: id },
        },
      });
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `An active monthly rate already exists for this fixed booking for ${nextMonth}/${nextYear}`,
        });
      }
    }

    await record.update({
      booking_id: nextBookingId,
      month: nextMonth,
      year: nextYear,
      total_json: totalJsonResult.provided ? totalJsonResult.value : record.total_json,
      status: statusResult.value,
      updated_at: new Date(),
    });

    const updatedRecord = await CompanyBookingMonthRates.findByPk(id, {
      include: rateIncludeRelations,
    });

    return res.status(200).json({
      success: true,
      message: "Company booking monthly rate updated successfully",
      data: updatedRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Update CompanyBookingMonthRate Error:",
      "Failed to update company booking monthly rate",
      error
    );
  }
};

// 7. Toggle status (Active 1 <-> Inactive 0)
exports.toggleCompanyBookingMonthRateStatus = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingMonthRates.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking monthly rate not found",
      });
    }

    const newStatus = Number(record.status) === 1 ? 0 : 1;

    if (newStatus === 1) {
      const conflict = await CompanyBookingMonthRates.findOne({
        where: {
          booking_id: record.booking_id,
          month: record.month,
          year: record.year,
          status: 1,
          id: { [Op.ne]: id },
        },
      });
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `Another active monthly rate already exists for this fixed booking for ${record.month}/${record.year}`,
        });
      }
    }

    await record.update({
      status: newStatus,
      updated_at: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Company booking monthly rate status updated successfully",
      data: {
        id: record.id,
        status: newStatus,
        updated_at: record.updated_at,
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Toggle CompanyBookingMonthRate Status Error:",
      "Failed to toggle company booking monthly rate status",
      error
    );
  }
};

// 8. Delete company booking monthly rate by ID
exports.deleteCompanyBookingMonthRate = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingMonthRates.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking monthly rate not found",
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: "Company booking monthly rate deleted successfully",
    });
  } catch (error) {
    return sendServerError(
      res,
      "Delete CompanyBookingMonthRate Error:",
      "Failed to delete company booking monthly rate",
      error
    );
  }
};
