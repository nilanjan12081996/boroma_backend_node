const { Op } = require("sequelize");
const CompanyBookingRates = require("../../models/company_booking_rates.model");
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

// 1. Create a fixed booking rate record
exports.createCompanyBookingRate = async (req, res) => {
  try {
    const rawBookingId = resolveBookingIdInput(req.body);
    const bookingId = parsePositiveInt(rawBookingId);
    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: "Valid booking_id (fixed booking ID) is required",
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
      const existingActive = await CompanyBookingRates.findOne({
        where: { booking_id: bookingId, status: 1 },
      });
      if (existingActive) {
        return res.status(409).json({
          success: false,
          message: "An active booking rate already exists for this fixed booking",
          data: existingActive,
        });
      }
    }

    const now = new Date();
    const created = await CompanyBookingRates.create({
      booking_id: bookingId,
      total_json: totalJsonResult.provided ? totalJsonResult.value : null,
      status: statusResult.value,
      created_at: now,
      updated_at: now,
    });

    const fullRecord = await CompanyBookingRates.findByPk(created.id, {
      include: rateIncludeRelations,
    });

    return res.status(201).json({
      success: true,
      message: "Company booking rate created successfully",
      data: fullRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Create CompanyBookingRate Error:",
      "Failed to create company booking rate",
      error
    );
  }
};

// 2. Get all company booking rates (supports ?booking_id=&company_reserve_id=&company_id=&status=)
exports.getAllCompanyBookingRates = async (req, res) => {
  try {
    const rawBookingId = resolveBookingIdInput(req.query);
    const { company_id, status } = req.query;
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

    const records = await CompanyBookingRates.findAll({
      where,
      include: buildReserveIncludes(companyIdFilter),
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Company booking rates fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get All CompanyBookingRates Error:",
      "Failed to fetch company booking rates",
      error
    );
  }
};

// 3. Get booking rates by fixed booking ID (booking_id -> company_reserve_cars.id)
exports.getCompanyBookingRatesByBookingId = async (req, res) => {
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

    const records = await CompanyBookingRates.findAll({
      where,
      include: rateIncludeRelations,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Fixed booking rates fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyBookingRates By Booking ID Error:",
      "Failed to fetch fixed booking rates",
      error
    );
  }
};

// 4. Get booking rates by company ID
exports.getCompanyBookingRatesByCompanyId = async (req, res) => {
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

    const records = await CompanyBookingRates.findAll({
      where,
      include: buildReserveIncludes(companyId),
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Company booking rates fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyBookingRates By Company ID Error:",
      "Failed to fetch company booking rates",
      error
    );
  }
};

// 5. Get single booking rate by ID
exports.getCompanyBookingRateById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingRates.findByPk(id, {
      include: rateIncludeRelations,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking rate not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Company booking rate fetched successfully",
      data: record,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyBookingRate By ID Error:",
      "Failed to fetch company booking rate",
      error
    );
  }
};

// 6. Update company booking rate by ID
exports.updateCompanyBookingRate = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingRates.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking rate not found",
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
      const conflict = await CompanyBookingRates.findOne({
        where: {
          booking_id: nextBookingId,
          status: 1,
          id: { [Op.ne]: id },
        },
      });
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: "An active booking rate already exists for this fixed booking",
        });
      }
    }

    await record.update({
      booking_id: nextBookingId,
      total_json: totalJsonResult.provided ? totalJsonResult.value : record.total_json,
      status: statusResult.value,
      updated_at: new Date(),
    });

    const updatedRecord = await CompanyBookingRates.findByPk(id, {
      include: rateIncludeRelations,
    });

    return res.status(200).json({
      success: true,
      message: "Company booking rate updated successfully",
      data: updatedRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Update CompanyBookingRate Error:",
      "Failed to update company booking rate",
      error
    );
  }
};

// 7. Toggle status (Active 1 <-> Inactive 0)
exports.toggleCompanyBookingRateStatus = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingRates.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking rate not found",
      });
    }

    const newStatus = Number(record.status) === 1 ? 0 : 1;

    if (newStatus === 1) {
      const conflict = await CompanyBookingRates.findOne({
        where: {
          booking_id: record.booking_id,
          status: 1,
          id: { [Op.ne]: id },
        },
      });
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: "Another active booking rate already exists for this fixed booking",
        });
      }
    }

    await record.update({
      status: newStatus,
      updated_at: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Company booking rate status updated successfully",
      data: {
        id: record.id,
        status: newStatus,
        updated_at: record.updated_at,
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Toggle CompanyBookingRate Status Error:",
      "Failed to toggle company booking rate status",
      error
    );
  }
};

// 8. Delete company booking rate by ID
exports.deleteCompanyBookingRate = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Valid id is required",
      });
    }

    const record = await CompanyBookingRates.findByPk(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Company booking rate not found",
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: "Company booking rate deleted successfully",
    });
  } catch (error) {
    return sendServerError(
      res,
      "Delete CompanyBookingRate Error:",
      "Failed to delete company booking rate",
      error
    );
  }
};
