const { Op } = require("sequelize");
const CompanyReserveCars = require("../../models/company_reserve_cars.model");
const Company = require("../../models/company.model");
const VehicleInfo = require("../../models/vehicle_info.model");
const Category = require("../../models/category.model");
require("../../models/category_vehical_map.model");

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

const includeRelations = [
  {
    model: Company,
    as: "company",
    attributes: ["id", "company_name", "company_email", "status"],
  },
  {
    model: VehicleInfo,
    as: "vehicle",
    attributes: ["id", "vehicle_no", "no_of_seat", "status"],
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

// 1. Create a new company reserved car entry
exports.createCompanyReserveCar = async (req, res) => {
  try {
    const { company_id, transport_id, close_time, status } = req.body;
    const rawOpenningTime =
      req.body.openning_time !== undefined ? req.body.openning_time : req.body.opening_time;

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

    const openTimeResult = normalizeTimeField(rawOpenningTime);
    if (openTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid openning_time format. Expected HH:MM or HH:MM:SS (24-hour)",
      });
    }

    const closeTimeResult = normalizeTimeField(close_time);
    if (closeTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid close_time format. Expected HH:MM or HH:MM:SS (24-hour)",
      });
    }

    const statusResult = normalizeStatus(status, 1);
    if (statusResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Expected 1 (active) or 0 (inactive)",
      });
    }

    const [company, vehicle] = await Promise.all([
      Company.findByPk(companyId),
      VehicleInfo.findByPk(transportId),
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

    const existing = await CompanyReserveCars.findOne({
      where: {
        company_id: companyId,
        transport_id: transportId,
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "This vehicle is already reserved for the specified company",
        data: existing,
      });
    }

    const now = new Date();
    const created = await CompanyReserveCars.create({
      company_id: companyId,
      transport_id: transportId,
      openning_time: openTimeResult.provided ? openTimeResult.value : null,
      close_time: closeTimeResult.provided ? closeTimeResult.value : null,
      status: statusResult.value,
      created_at: now,
      updated_at: now,
    });

    const fullRecord = await CompanyReserveCars.findByPk(created.id, {
      include: includeRelations,
    });

    return res.status(201).json({
      success: true,
      message: "Company reserved car created successfully",
      data: fullRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Create CompanyReserveCar Error:",
      "Failed to create company reserved car",
      error
    );
  }
};

// 2. Get all company reserved cars (supports ?company_id=&transport_id=&status=&search=)
exports.getAllCompanyReserveCars = async (req, res) => {
  try {
    const { company_id, transport_id, status, search } = req.query;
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

    return res.status(200).json({
      success: true,
      message: "Company reserved cars fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get All CompanyReserveCars Error:",
      "Failed to fetch company reserved cars",
      error
    );
  }
};

// 3. Get reserved cars for a specific company
exports.getCompanyReserveCarsByCompanyId = async (req, res) => {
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

    const records = await CompanyReserveCars.findAll({
      where,
      include: includeRelations,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Company reserved cars fetched successfully",
      total: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyReserveCars By Company Error:",
      "Failed to fetch company reserved cars",
      error
    );
  }
};

// 4. Get single company reserved car by ID
exports.getCompanyReserveCarById = async (req, res) => {
  try {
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
        message: "Company reserved car not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Company reserved car fetched successfully",
      data: record,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyReserveCar By ID Error:",
      "Failed to fetch company reserved car",
      error
    );
  }
};

// 5. Update company reserved car by ID
exports.updateCompanyReserveCar = async (req, res) => {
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
        message: "Company reserved car not found",
      });
    }

    const { company_id, transport_id, close_time, status } = req.body;
    const rawOpenningTime =
      req.body.openning_time !== undefined ? req.body.openning_time : req.body.opening_time;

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
      nextTransportId = parsedTransportId;
    }

    const openTimeResult = normalizeTimeField(rawOpenningTime);
    if (openTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid openning_time format. Expected HH:MM or HH:MM:SS (24-hour)",
      });
    }

    const closeTimeResult = normalizeTimeField(close_time);
    if (closeTimeResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid close_time format. Expected HH:MM or HH:MM:SS (24-hour)",
      });
    }

    const statusResult = normalizeStatus(status, record.status);
    if (statusResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Expected 1 (active) or 0 (inactive)",
      });
    }

    const conflict = await CompanyReserveCars.findOne({
      where: {
        company_id: nextCompanyId,
        transport_id: nextTransportId,
        id: { [Op.ne]: id },
      },
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: "This vehicle is already reserved for the specified company",
      });
    }

    await record.update({
      company_id: nextCompanyId,
      transport_id: nextTransportId,
      openning_time: openTimeResult.provided ? openTimeResult.value : record.openning_time,
      close_time: closeTimeResult.provided ? closeTimeResult.value : record.close_time,
      status: statusResult.value,
      updated_at: new Date(),
    });

    const updatedRecord = await CompanyReserveCars.findByPk(id, {
      include: includeRelations,
    });

    return res.status(200).json({
      success: true,
      message: "Company reserved car updated successfully",
      data: updatedRecord,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Update CompanyReserveCar Error:",
      "Failed to update company reserved car",
      error
    );
  }
};

// 6. Toggle status (Active 1 <-> Inactive 0)
exports.toggleCompanyReserveCarStatus = async (req, res) => {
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
        message: "Company reserved car not found",
      });
    }

    const newStatus = Number(record.status) === 1 ? 0 : 1;
    await record.update({
      status: newStatus,
      updated_at: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Company reserved car status updated successfully",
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
      "Failed to toggle company reserved car status",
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
        message: "Company reserved car not found",
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: "Company reserved car deleted successfully",
    });
  } catch (error) {
    return sendServerError(
      res,
      "Delete CompanyReserveCar Error:",
      "Failed to delete company reserved car",
      error
    );
  }
};
