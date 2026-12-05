const { Op } = require("sequelize");
const CompanyOperatorAdminMap = require("../../models/company_operator_admin_map.model");
const Company = require("../../models/company.model");
const CompanyOperatorAdmin = require("../../models/company_operator_admin.model");

const OPERATOR_PUBLIC_ATTRIBUTES = { exclude: ["password", "otp"] };

/**
 * Normalize a single ID, array, or comma-separated string into unique positive integers.
 */
const normalizeIdArray = (singleId, multipleIds) => {
  let rawList = [];

  if (Array.isArray(multipleIds)) {
    rawList = multipleIds;
  } else if (typeof multipleIds === "string" && multipleIds.trim()) {
    rawList = multipleIds.split(",").map((item) => item.trim());
  } else if (singleId !== undefined && singleId !== null && singleId !== "") {
    rawList = [singleId];
  }

  return [...new Set(rawList.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0))];
};

/**
 * Standard include config for CompanyOperatorAdminMap queries.
 */
const getMappingIncludes = () => [
  {
    model: Company,
    as: "company",
    attributes: ["id", "company_name", "company_email", "status"],
  },
  {
    model: CompanyOperatorAdmin,
    as: "operatorAdmin",
    attributes: OPERATOR_PUBLIC_ATTRIBUTES,
  },
];

/**
 * Format a Company instance with its mapped operator admins list.
 */
const formatCompanyWithOperatorAdmins = (companyInstance) => {
  const companyJson = companyInstance.toJSON ? companyInstance.toJSON() : companyInstance;
  const mappings = Array.isArray(companyJson.operatorAdminMappings)
    ? companyJson.operatorAdminMappings
    : [];

  const operatorAdmins = mappings
    .filter((mapping) => mapping.operatorAdmin)
    .map((mapping) => ({
      map_id: mapping.id,
      map_status: mapping.status,
      assigned_at: mapping.created_at,
      updated_at: mapping.updated_at,
      ...mapping.operatorAdmin,
    }));

  return {
    id: companyJson.id,
    company_name: companyJson.company_name,
    company_email: companyJson.company_email,
    status: companyJson.status,
    total_operator_admins: operatorAdmins.length,
    operator_admins: operatorAdmins,
  };
};

/**
 * Shared 500 error responder.
 */
const sendServerError = (res, logPrefix, message, error) => {
  console.error(logPrefix, error);
  return res.status(500).json({
    success: false,
    message,
    error: error.message,
  });
};

/**
 * 1. Assign / Map single or multiple Operator Admins to a Company
 * Body: { company_id, operator_admin_id | operator_admin_ids, status, replace }
 */
exports.createCompanyOperatorAdminMap = async (req, res) => {
  try {
    const { company_id, operator_admin_id, operator_admin_ids, status, replace } = req.body;

    if (!company_id) {
      return res.status(400).json({
        success: false,
        message: "company_id is required",
      });
    }

    const operatorIds = normalizeIdArray(operator_admin_id, operator_admin_ids);
    if (operatorIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one valid operator_admin_id is required",
      });
    }

    const company = await Company.findByPk(company_id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const existingOperators = await CompanyOperatorAdmin.findAll({
      where: { id: operatorIds },
      attributes: ["id"],
    });
    const validOperatorIds = existingOperators.map((op) => Number(op.id));
    const missingOperatorIds = operatorIds.filter((id) => !validOperatorIds.includes(id));

    if (validOperatorIds.length === 0) {
      return res.status(404).json({
        success: false,
        message: "None of the provided operator admins exist",
        missing_operator_admin_ids: missingOperatorIds,
      });
    }

    if (replace === true) {
      await CompanyOperatorAdminMap.destroy({ where: { company_id } });
    }

    const existingMappings = await CompanyOperatorAdminMap.findAll({
      where: {
        company_id,
        operator_admin_id: validOperatorIds,
      },
      attributes: ["operator_admin_id"],
    });

    const alreadyMappedIds = existingMappings.map((m) => Number(m.operator_admin_id));
    const newOperatorIds = validOperatorIds.filter((id) => !alreadyMappedIds.includes(id));

    if (newOperatorIds.length === 0) {
      return res.status(409).json({
        success: false,
        message: "Provided operator admin(s) are already assigned to this company",
        already_mapped_operator_admin_ids: alreadyMappedIds,
        missing_operator_admin_ids: missingOperatorIds,
      });
    }

    const now = new Date();
    const mapStatus = status !== undefined ? Number(status) : 1;
    const records = newOperatorIds.map((opId) => ({
      company_id: Number(company_id),
      operator_admin_id: opId,
      status: mapStatus,
      created_at: now,
      updated_at: now,
    }));

    const created = await CompanyOperatorAdminMap.bulkCreate(records);

    return res.status(201).json({
      success: true,
      message: `${created.length} operator admin(s) assigned to company successfully`,
      created_count: created.length,
      skipped_already_mapped_ids: alreadyMappedIds,
      missing_operator_admin_ids: missingOperatorIds,
      data: created,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Create CompanyOperatorAdminMap error:",
      "Failed to assign operator admin(s) to company",
      error
    );
  }
};

/**
 * 2. Show a Company with its multiple Operator Admins
 * Params: :company_id
 * Query: ?status=1 (optional mapping status filter)
 */
exports.getCompanyWithOperatorAdmins = async (req, res) => {
  try {
    const { company_id } = req.params;
    const { status } = req.query;

    const mapWhere = {};
    if (status !== undefined && status !== "" && status !== "all") {
      mapWhere.status = Number(status);
    }

    const company = await Company.findByPk(company_id, {
      attributes: ["id", "company_name", "company_email", "status"],
      include: [
        {
          model: CompanyOperatorAdminMap,
          as: "operatorAdminMappings",
          where: Object.keys(mapWhere).length > 0 ? mapWhere : undefined,
          required: false,
          include: [
            {
              model: CompanyOperatorAdmin,
              as: "operatorAdmin",
              attributes: OPERATOR_PUBLIC_ATTRIBUTES,
            },
          ],
        },
      ],
      order: [
        [{ model: CompanyOperatorAdminMap, as: "operatorAdminMappings" }, "id", "DESC"],
      ],
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Company operator admins fetched successfully",
      data: formatCompanyWithOperatorAdmins(company),
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get company with operator admins error:",
      "Failed to fetch company operator admins",
      error
    );
  }
};

/**
 * 3. Show All Companies with their multiple Operator Admins
 * Query: ?company_id=...&status=...&map_status=...&search=...
 */
exports.getAllCompaniesWithOperatorAdmins = async (req, res) => {
  try {
    const { company_id, status, map_status, search } = req.query;

    const companyWhere = {};
    if (company_id) {
      companyWhere.id = Number(company_id);
    }
    if (status !== undefined && status !== "" && status !== "all") {
      companyWhere.status = Number(status);
    }
    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      companyWhere[Op.or] = [
        { company_name: { [Op.like]: term } },
        { company_email: { [Op.like]: term } },
      ];
    }

    const mapWhere = {};
    if (map_status !== undefined && map_status !== "" && map_status !== "all") {
      mapWhere.status = Number(map_status);
    }

    const companies = await Company.findAll({
      where: companyWhere,
      attributes: ["id", "company_name", "company_email", "status"],
      include: [
        {
          model: CompanyOperatorAdminMap,
          as: "operatorAdminMappings",
          where: Object.keys(mapWhere).length > 0 ? mapWhere : undefined,
          required: false,
          include: [
            {
              model: CompanyOperatorAdmin,
              as: "operatorAdmin",
              attributes: OPERATOR_PUBLIC_ATTRIBUTES,
            },
          ],
        },
      ],
      order: [
        ["id", "DESC"],
        [{ model: CompanyOperatorAdminMap, as: "operatorAdminMappings" }, "id", "DESC"],
      ],
    });

    const formatted = companies.map(formatCompanyWithOperatorAdmins);

    return res.status(200).json({
      success: true,
      message: "Companies with operator admins fetched successfully",
      total: formatted.length,
      data: formatted,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get all companies with operator admins error:",
      "Failed to fetch companies with operator admins",
      error
    );
  }
};

/**
 * 4. Get All Mapping Rows (supports ?company_id=...&operator_admin_id=...&status=...)
 */
exports.getAllCompanyOperatorAdminMaps = async (req, res) => {
  try {
    const { company_id, operator_admin_id, status } = req.query;
    const filter = {};

    if (company_id) filter.company_id = Number(company_id);
    if (operator_admin_id) filter.operator_admin_id = Number(operator_admin_id);
    if (status !== undefined && status !== "" && status !== "all") {
      filter.status = Number(status);
    }

    const mappings = await CompanyOperatorAdminMap.findAll({
      where: filter,
      include: getMappingIncludes(),
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Company operator admin mappings fetched successfully",
      total: mappings.length,
      data: mappings,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get all CompanyOperatorAdminMaps error:",
      "Failed to fetch company operator admin mappings",
      error
    );
  }
};

/**
 * 5. Get Single Mapping by ID
 * Params: :id
 */
exports.getCompanyOperatorAdminMapById = async (req, res) => {
  try {
    const { id } = req.params;
    const mapping = await CompanyOperatorAdminMap.findByPk(id, {
      include: getMappingIncludes(),
    });

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Mapping not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Mapping fetched successfully",
      data: mapping,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Get CompanyOperatorAdminMap by ID error:",
      "Failed to fetch mapping",
      error
    );
  }
};

/**
 * 6. Update Mapping by ID
 * Params: :id
 * Body: { company_id, operator_admin_id, status }
 */
exports.updateCompanyOperatorAdminMap = async (req, res) => {
  try {
    const { id } = req.params;
    const mapping = await CompanyOperatorAdminMap.findByPk(id);

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Mapping not found",
      });
    }

    const nextCompanyId =
      req.body.company_id !== undefined ? Number(req.body.company_id) : Number(mapping.company_id);
    const nextOperatorId =
      req.body.operator_admin_id !== undefined
        ? Number(req.body.operator_admin_id)
        : Number(mapping.operator_admin_id);

    if (req.body.company_id !== undefined) {
      const company = await Company.findByPk(nextCompanyId);
      if (!company) {
        return res.status(404).json({ success: false, message: "Company not found" });
      }
    }

    if (req.body.operator_admin_id !== undefined) {
      const operator = await CompanyOperatorAdmin.findByPk(nextOperatorId);
      if (!operator) {
        return res.status(404).json({ success: false, message: "Company Operator Admin not found" });
      }
    }

    const duplicate = await CompanyOperatorAdminMap.findOne({
      where: {
        company_id: nextCompanyId,
        operator_admin_id: nextOperatorId,
        id: { [Op.ne]: id },
      },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This operator admin is already assigned to the selected company",
      });
    }

    const updateFields = {
      company_id: nextCompanyId,
      operator_admin_id: nextOperatorId,
      updated_at: new Date(),
    };

    if (req.body.status !== undefined) {
      updateFields.status = Number(req.body.status);
    }

    await mapping.update(updateFields);

    const updatedMapping = await CompanyOperatorAdminMap.findByPk(id, {
      include: getMappingIncludes(),
    });

    return res.status(200).json({
      success: true,
      message: "Mapping updated successfully",
      data: updatedMapping,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Update CompanyOperatorAdminMap error:",
      "Failed to update mapping",
      error
    );
  }
};

/**
 * 7. Toggle Mapping Status (1 <-> 0)
 * Params: :id
 */
exports.toggleCompanyOperatorAdminMapStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const mapping = await CompanyOperatorAdminMap.findByPk(id);

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Mapping not found",
      });
    }

    const newStatus = mapping.status === 1 ? 0 : 1;
    await mapping.update({
      status: newStatus,
      updated_at: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: `Mapping status set to ${newStatus === 1 ? "Active" : "Inactive"}`,
      data: {
        id: mapping.id,
        company_id: mapping.company_id,
        operator_admin_id: mapping.operator_admin_id,
        status: newStatus,
        updated_at: mapping.updated_at,
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Toggle CompanyOperatorAdminMap status error:",
      "Failed to toggle mapping status",
      error
    );
  }
};

/**
 * 8. Delete Mapping by ID
 * Params: :id
 */
exports.deleteCompanyOperatorAdminMap = async (req, res) => {
  try {
    const { id } = req.params;
    const mapping = await CompanyOperatorAdminMap.findByPk(id);

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Mapping not found",
      });
    }

    await mapping.destroy();

    return res.status(200).json({
      success: true,
      message: "Company operator admin mapping deleted successfully",
      deleted_id: Number(id),
    });
  } catch (error) {
    return sendServerError(
      res,
      "Delete CompanyOperatorAdminMap error:",
      "Failed to delete mapping",
      error
    );
  }
};

/**
 * 9. Unassign a specific Operator Admin from a Company
 * Params: :company_id, :operator_admin_id
 */
exports.unassignOperatorAdminFromCompany = async (req, res) => {
  try {
    const { company_id, operator_admin_id } = req.params;
    const deletedCount = await CompanyOperatorAdminMap.destroy({
      where: {
        company_id: Number(company_id),
        operator_admin_id: Number(operator_admin_id),
      },
    });

    if (deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Mapping not found for the specified company and operator admin",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Operator admin unassigned from company successfully",
      company_id: Number(company_id),
      operator_admin_id: Number(operator_admin_id),
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unassign operator admin error:",
      "Failed to unassign operator admin from company",
      error
    );
  }
};
