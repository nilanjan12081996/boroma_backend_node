const { Op } = require("sequelize");
const path = require("path");
const VehicleInfo = require("../../models/vehicle_info.model");
const Category = require("../../models/category.model");
const CategoryVehicalMap = require("../../models/category_vehical_map.model");
const VehicleImage = require("../../models/vehicle_image.model");
const VehicleRC = require("../../models/vehicle_rc.model");
const VehicleFitness = require("../../models/vehicle_fitness.model");
const VehicleInsurance = require("../../models/vehicle_insurance.model");
const VehiclePollution = require("../../models/vehicle_pollution.model");
const VehiclePermit = require("../../models/vehicle_permit.model");
const VehicleTax = require("../../models/vehicle_tax.model");
const CompanyReserveCars = require("../../models/company_reserve_cars.model");
const ReplaceCar = require("../../models/replace_car.model");
const mappingController = require("../category_vehical_map/category_vehical_map.controller");
const {
  buildDateRangeOverlapWhere,
  deactivateExpiredCompanyReserves,
} = require("../../utils/fleetAvailability");

// Helper to normalize insourcing flag (1 = insourcing, 0 = outsourcing)
const parseInsourcingValue = (value, defaultValue = 1) => {
  if (value === undefined) {
    return { provided: false, value: defaultValue };
  }
  if (value === 1 || value === "1" || value === true || value === "true") {
    return { provided: true, value: 1 };
  }
  if (value === 0 || value === "0" || value === false || value === "false") {
    return { provided: true, value: 0 };
  }
  return { provided: true, error: true };
};

// Helper to collect and resolve all Category IDs for a vehicle
const resolveCategoryIds = async (body) => {
  const allIds = [];

  // 1. Process category_ids (Array, string, or number)
  if (Array.isArray(body.category_ids)) {
    allIds.push(...body.category_ids);
  } else if (typeof body.category_ids === "string") {
    allIds.push(...body.category_ids.split(",").map((s) => s.trim()));
  } else if (body.category_ids) {
    allIds.push(body.category_ids);
  }

  // 2. Process category_id (Array, string, or number)
  if (Array.isArray(body.category_id)) {
    allIds.push(...body.category_id);
  } else if (typeof body.category_id === "string") {
    allIds.push(...body.category_id.split(",").map((s) => s.trim()));
  } else if (body.category_id) {
    allIds.push(body.category_id);
  }

  // 3. Process categories array
  if (Array.isArray(body.categories)) {
    body.categories.forEach((c) => {
      if (typeof c === "object" && c !== null) {
        if (c.id) allIds.push(c.id);
        if (c.category_id) allIds.push(c.category_id);
      } else if (c) {
        allIds.push(c);
      }
    });
  }

  // 4. Auto-resolve IDs from classification keys / names:
  // transport_type, vehicle_type, vehicle_model, fuel_type
  const classificationNames = [
    body.transport_type,
    body.vehicle_type,
    body.vehicle_model,
    body.fuel_type,
  ]
    .filter(Boolean)
    .map((v) => String(v).trim());

  if (classificationNames.length > 0) {
    try {
      const lowerKeys = classificationNames.map((v) => v.toLowerCase());
      const matchedCats = await Category.findAll({
        where: {
          [Op.or]: [
            { short_name: { [Op.in]: lowerKeys } },
            { category_name: { [Op.in]: classificationNames } },
          ],
        },
        attributes: ["id", "short_name", "category_name"],
      });
      matchedCats.forEach((c) => allIds.push(c.id));
    } catch (err) {
      console.warn("Classification lookup error:", err.message);
    }
  }

  return [...new Set(allIds.map(Number).filter((id) => !isNaN(id) && id > 0))];
};

// Create vehicle info
exports.createVehicleInfo = async (req, res) => {
  try {
    const { vehicle_no, no_of_seat, status, insourcing } = req.body;

    if (!vehicle_no) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number is required",
      });
    }

    const insourcingResult = parseInsourcingValue(insourcing, 1);
    if (insourcingResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid insourcing value. Expected 1 (insourcing) or 0 (outsourcing)",
      });
    }

    // Check if vehicle_no already exists
    const existingVehicle = await VehicleInfo.findOne({
      where: { vehicle_no },
    });

    if (existingVehicle) {
      return res.status(409).json({
        success: false,
        message: "Vehicle with this vehicle number already exists",
      });
    }

    const vehicleData = await VehicleInfo.create({
      vehicle_no,
      no_of_seat: no_of_seat !== undefined ? no_of_seat : null,
      insourcing: insourcingResult.value,
      status: status !== undefined ? status : 1,
    });

    // Map all provided categories to the created vehicle
    const validCats = await resolveCategoryIds(req.body);
    if (validCats.length > 0) {
      await CategoryVehicalMap.bulkCreate(
        validCats.map((catId) => ({
          vehicle_id: vehicleData.id,
          category_id: catId,
          status: 1,
        }))
      );
    }

    return res.status(201).json({
      success: true,
      message: "Vehicle info created successfully",
      data: vehicleData,
      mapped_category_ids: validCats,
    });
  } catch (error) {
    console.error("Create vehicle info error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create vehicle info",
      error: error.message,
    });
  }
};

// Get all vehicle info (with complete details: categories + images)
exports.getAllVehicleInfo = async (req, res) => {
  return mappingController.getAllVehiclesFullDetails(req, res);
};

// Get vehicle info by ID (with complete details: categories + images)
exports.getVehicleInfoById = async (req, res) => {
  return mappingController.getVehicleFullDetails(req, res);
};

// Update vehicle info
exports.updateVehicleInfo = async (req, res) => {
  try {
    const { id } = req.params;
    const { vehicle_no, no_of_seat, status, insourcing } = req.body;

    const vehicle = await VehicleInfo.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    const insourcingResult = parseInsourcingValue(insourcing, vehicle.insourcing);
    if (insourcingResult.error) {
      return res.status(400).json({
        success: false,
        message: "Invalid insourcing value. Expected 1 (insourcing) or 0 (outsourcing)",
      });
    }

    // Check uniqueness if vehicle_no is updated
    if (vehicle_no && vehicle_no !== vehicle.vehicle_no) {
      const existingVehicle = await VehicleInfo.findOne({
        where: { vehicle_no },
      });

      if (existingVehicle) {
        return res.status(409).json({
          success: false,
          message: "Vehicle number already exists",
        });
      }
    }

    // Prevent switching to outsourcing while assigned to an active/upcoming fixed booking or replacement car
    if (Number(vehicle.insourcing) === 1 && insourcingResult.value === 0) {
      await deactivateExpiredCompanyReserves();
      const activeOverlap = buildDateRangeOverlapWhere({ includeUpcoming: true });
      const [activeReserve, activeReplace] = await Promise.all([
        CompanyReserveCars.findOne({
          where: {
            transport_id: vehicle.id,
            status: 1,
            [Op.and]: activeOverlap,
          },
        }),
        ReplaceCar.findOne({
          where: {
            transport_id: vehicle.id,
            status: 1,
            [Op.and]: activeOverlap,
          },
        }),
      ]);

      if (activeReserve) {
        return res.status(409).json({
          success: false,
          message:
            "Cannot change this vehicle to outsourcing while it is assigned to an active or upcoming fixed booking",
        });
      }
      if (activeReplace) {
        return res.status(409).json({
          success: false,
          message:
            "Cannot change this vehicle to outsourcing while it is assigned as an active or upcoming replacement car",
        });
      }
    }

    await vehicle.update({
      vehicle_no: vehicle_no !== undefined ? vehicle_no : vehicle.vehicle_no,
      no_of_seat: no_of_seat !== undefined ? no_of_seat : vehicle.no_of_seat,
      insourcing: insourcingResult.value,
      status: status !== undefined ? status : vehicle.status,
    });

    // Check if category information was provided
    const hasCategoryInput =
      req.body.category_id !== undefined ||
      req.body.category_ids !== undefined ||
      req.body.categories !== undefined ||
      req.body.transport_type !== undefined ||
      req.body.vehicle_type !== undefined ||
      req.body.vehicle_model !== undefined ||
      req.body.fuel_type !== undefined;

    if (hasCategoryInput) {
      const validCats = await resolveCategoryIds(req.body);
      await CategoryVehicalMap.destroy({ where: { vehicle_id: vehicle.id } });
      if (validCats.length > 0) {
        await CategoryVehicalMap.bulkCreate(
          validCats.map((catId) => ({
            vehicle_id: vehicle.id,
            category_id: catId,
            status: 1,
          }))
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Vehicle info updated successfully",
      data: vehicle,
    });
  } catch (error) {
    console.error("Update vehicle info error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update vehicle info",
      error: error.message,
    });
  }
};

// Delete vehicle info
exports.deleteVehicleInfo = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await VehicleInfo.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    // Also remove category mappings for this vehicle
    await CategoryVehicalMap.destroy({ where: { vehicle_id: id } });

    await vehicle.destroy();

    return res.status(200).json({
      success: true,
      message: "Vehicle info deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete vehicle info",
      error: error.message,
    });
  }
};

// Toggle status (Active / Inactive)
exports.toggleVehicleInfoStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await VehicleInfo.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    const newStatus = vehicle.status === 1 ? 0 : 1;

    await vehicle.update({
      status: newStatus,
    });

    return res.status(200).json({
      success: true,
      message: "Vehicle status updated successfully",
      data: {
        id: vehicle.id,
        vehicle_no: vehicle.vehicle_no,
        status: vehicle.status,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to toggle vehicle status",
      error: error.message,
    });
  }
};

// Document configurations matching fleet compliance requirements
const VEHICLE_DOC_CONFIGS = [
  { key: "rc", label: "RC", fullLabel: "RC (Lifetime)", model: VehicleRC, isLifetimeAllowed: true },
  { key: "fitness", label: "Fitness", fullLabel: "Fitness", model: VehicleFitness, isLifetimeAllowed: false },
  { key: "insurance", label: "Insurance", fullLabel: "Insurance", model: VehicleInsurance, isLifetimeAllowed: false },
  { key: "pollution", label: "PUC", fullLabel: "PUC", model: VehiclePollution, isLifetimeAllowed: false },
  { key: "permit", label: "Permit", fullLabel: "Permit", model: VehiclePermit, isLifetimeAllowed: false },
  { key: "tax", label: "Road Tax", fullLabel: "Road Tax", model: VehicleTax, isLifetimeAllowed: false },
];

// Evaluate compliance status for a single document record
const evaluateDocumentRecord = (record, { isLifetimeAllowed = false }, baseUrl) => {
  if (!record) {
    return {
      record_id: null,
      is_ok: false,
      label: "Need",
      status: "Missing",
      exp_date: null,
      days_left: null,
      document_url: null,
      full_document_url: null,
      db_status: null,
    };
  }

  const dbStatus = record.status !== undefined && record.status !== null ? Number(record.status) : 1;
  const rawDocUrl = record.document_url || null;
  const cleanFile = rawDocUrl ? path.basename(String(rawDocUrl)) : null;
  const fullDocumentUrl = cleanFile
    ? rawDocUrl.startsWith("http://") || rawDocUrl.startsWith("https://")
      ? rawDocUrl
      : `${baseUrl}/uploads/${cleanFile}`
    : null;
  const expDateStr = record.exp_date ? String(record.exp_date).split("T")[0] : null;

  if (dbStatus === 0) {
    return {
      record_id: record.id,
      is_ok: false,
      label: "Need",
      status: "Inactive",
      exp_date: expDateStr,
      days_left: null,
      document_url: rawDocUrl,
      full_document_url: fullDocumentUrl,
      db_status: dbStatus,
    };
  }

  if (!expDateStr) {
    // RC (Lifetime) is valid when active even without an expiry date
    if (isLifetimeAllowed) {
      return {
        record_id: record.id,
        is_ok: true,
        label: "OK",
        status: "Lifetime",
        exp_date: null,
        days_left: null,
        document_url: rawDocUrl,
        full_document_url: fullDocumentUrl,
        db_status: dbStatus,
      };
    }
    return {
      record_id: record.id,
      is_ok: false,
      label: "Need",
      status: "Pending",
      exp_date: null,
      days_left: null,
      document_url: rawDocUrl,
      full_document_url: fullDocumentUrl,
      db_status: dbStatus,
    };
  }

  const parts = expDateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return {
      record_id: record.id,
      is_ok: true,
      label: "OK",
      status: "Valid",
      exp_date: expDateStr,
      days_left: null,
      document_url: rawDocUrl,
      full_document_url: fullDocumentUrl,
      db_status: dbStatus,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(parts[0], parts[1] - 1, parts[2]);
  expiry.setHours(0, 0, 0, 0);
  const diffDays = Math.round((expiry - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      record_id: record.id,
      is_ok: false,
      label: "Need",
      status: "Expired",
      exp_date: expDateStr,
      days_left: diffDays,
      document_url: rawDocUrl,
      full_document_url: fullDocumentUrl,
      db_status: dbStatus,
    };
  }

  return {
    record_id: record.id,
    is_ok: true,
    label: "OK",
    status: diffDays <= 7 ? "Expiring Soon" : "Valid",
    exp_date: expDateStr,
    days_left: diffDays,
    document_url: rawDocUrl,
    full_document_url: fullDocumentUrl,
    db_status: dbStatus,
  };
};

// Format required documents list into natural readable text (e.g. "Fitness & Road Tax")
const formatRequiredDocsText = (docLabels) => {
  if (!docLabels || docLabels.length === 0) return "All OK";
  if (docLabels.length === 1) return docLabels[0];
  if (docLabels.length === 2) return `${docLabels[0]} & ${docLabels[1]}`;
  return `${docLabels.slice(0, -1).join(", ")} & ${docLabels[docLabels.length - 1]}`;
};

// Get complete vehicle documents compliance listing (RC, Fitness, Insurance, PUC, Permit, Road Tax)
exports.getVehiclesDocumentsSummary = async (req, res) => {
  try {
    const { search, status, filter, doc_type, insourcing } = req.query;
    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const where = {};
    if (status !== undefined && status !== "" && status !== "all") {
      where.status = Number(status);
    }
    if (insourcing !== undefined && insourcing !== "" && insourcing !== "all") {
      const insourcingResult = parseInsourcingValue(insourcing);
      if (insourcingResult.error) {
        return res.status(400).json({
          success: false,
          message: "Invalid insourcing filter. Expected 1 (insourcing) or 0 (outsourcing)",
        });
      }
      where.insourcing = insourcingResult.value;
    }
    if (search && search.trim()) {
      where.vehicle_no = { [Op.like]: `%${search.trim()}%` };
    }

    const vehicles = await VehicleInfo.findAll({
      where,
      include: [
        {
          model: Category,
          as: "categories",
          through: { attributes: ["id", "status"] },
        },
        {
          model: VehicleImage,
          as: "images",
          attributes: ["id", "image", "status"],
        },
      ],
      order: [["id", "ASC"]],
    });

    const vehicleIds = vehicles.map((v) => v.id);

    // Fetch latest documents per vehicle in parallel without Cartesian join
    const docMaps = {};
    if (vehicleIds.length > 0) {
      const docResults = await Promise.all(
        VEHICLE_DOC_CONFIGS.map((cfg) =>
          cfg.model.findAll({
            where: { vehical_id: { [Op.in]: vehicleIds } },
            order: [["id", "DESC"]],
          })
        )
      );

      VEHICLE_DOC_CONFIGS.forEach((cfg, idx) => {
        const mapByVehicle = new Map();
        for (const rec of docResults[idx]) {
          const vKey = String(rec.vehical_id);
          if (!mapByVehicle.has(vKey)) {
            mapByVehicle.set(vKey, rec);
          }
        }
        docMaps[cfg.key] = mapByVehicle;
      });
    } else {
      VEHICLE_DOC_CONFIGS.forEach((cfg) => {
        docMaps[cfg.key] = new Map();
      });
    }

    const missingCounts = {
      rc: 0,
      fitness: 0,
      insurance: 0,
      pollution: 0,
      permit: 0,
      tax: 0,
    };
    let vehiclesRequiringDocuments = 0;
    let fullyCompliantVehicles = 0;

    const allRows = vehicles.map((v) => {
      const json = v.toJSON ? v.toJSON() : v;
      const vKey = String(json.id);

      const documents = {};
      const requiredDocs = [];

      VEHICLE_DOC_CONFIGS.forEach((cfg) => {
        const latestRec = docMaps[cfg.key].get(vKey) || null;
        const evalResult = evaluateDocumentRecord(latestRec, cfg, baseUrl);
        documents[cfg.key] = evalResult;
        if (!evalResult.is_ok) {
          requiredDocs.push(cfg.label);
          missingCounts[cfg.key] += 1;
        }
      });

      const needsDocuments = requiredDocs.length > 0;
      if (needsDocuments) {
        vehiclesRequiringDocuments += 1;
      } else {
        fullyCompliantVehicles += 1;
      }

      return {
        id: json.id,
        vehicle_no: json.vehicle_no,
        no_of_seat: json.no_of_seat,
        insourcing: json.insourcing,
        status: json.status,
        categories: json.categories || [],
        images: json.images || [],
        documents,
        required_documents: requiredDocs,
        required_documents_text: formatRequiredDocsText(requiredDocs),
        needs_documents: needsDocuments,
        completed_count: VEHICLE_DOC_CONFIGS.length - requiredDocs.length,
        total_docs_count: VEHICLE_DOC_CONFIGS.length,
      };
    });

    // Apply optional compliance filters after summary counts are computed
    let filteredRows = allRows;
    if (filter === "required") {
      filteredRows = filteredRows.filter((r) => r.needs_documents);
    } else if (filter === "complete") {
      filteredRows = filteredRows.filter((r) => !r.needs_documents);
    }

    if (doc_type && VEHICLE_DOC_CONFIGS.some((c) => c.key === doc_type)) {
      filteredRows = filteredRows.filter((r) => !r.documents[doc_type]?.is_ok);
    }

    return res.status(200).json({
      success: true,
      message: "Vehicles documents listing fetched successfully",
      summary: {
        total_vehicles: allRows.length,
        vehicles_requiring_documents: vehiclesRequiringDocuments,
        fully_compliant_vehicles: fullyCompliantVehicles,
        missing_counts: missingCounts,
      },
      total: filteredRows.length,
      data: filteredRows,
    });
  } catch (error) {
    console.error("Get vehicles documents summary error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch vehicles documents listing",
      error: error.message,
    });
  }
};
