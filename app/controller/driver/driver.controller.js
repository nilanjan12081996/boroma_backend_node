const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Driver = require("../../models/driver.model");
const DriverAssign = require("../../models/driver_assign.model");
const { getBookedDriverIds } = require("../../utils/fleetAvailability");
const { Op } = require("sequelize");

// Helper to collect uploaded file from multer
const getUploadedFile = (req) => {
  if (req.file) return req.file;
  if (Array.isArray(req.files) && req.files.length > 0) return req.files[0];
  if (req.files && typeof req.files === "object") {
    for (const key of Object.keys(req.files)) {
      const item = req.files[key];
      if (Array.isArray(item) && item.length > 0) return item[0];
      if (item) return item;
    }
  }
  return null;
};

// Helper to safely delete file from uploads
const deleteUploadedFile = (file) => {
  if (!file) return;
  const filePath = typeof file === "string" ? file : file?.path;
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error("Failed to delete file:", err.message);
    }
  }
};

// Helper to generate a random password if not supplied
function generateRandomPassword() {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const special = "@#$!%*?&";

  let password = "";
  password += upper[Math.floor(Math.random() * upper.length)];
  password += special[Math.floor(Math.random() * special.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];

  const allChars = upper + lower + numbers + special;
  for (let i = 3; i < 8; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  return password
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");
}

// 1. Create / Register Driver
exports.createDriver = async (req, res) => {
  const uploadedFile = getUploadedFile(req);
  try {
    const driver_name = (req.body.driver_name || req.body.name || "").trim();
    const driver_phone = (
      req.body.driver_phone ||
      req.body.phone ||
      req.body.phone_number ||
      ""
    ).trim();
    const driver_email = (req.body.driver_email || req.body.email || "").trim() || null;
    const password = req.body.password;
    const status =
      req.body.status !== undefined ? Number(req.body.status) : 1; // Default 1 (Active)

    // profile_img from uploaded file or body string
    let profile_img = null;
    if (uploadedFile) {
      profile_img = uploadedFile.filename;
    } else if (req.body.profile_img || req.body.image) {
      profile_img = (req.body.profile_img || req.body.image).trim();
    }

    if (!driver_name || !driver_phone) {
      deleteUploadedFile(uploadedFile);
      return res.status(400).json({
        success: false,
        message: "driver_name and driver_phone are required",
      });
    }

    // Check duplicate phone
    const existingPhone = await Driver.findOne({ where: { driver_phone } });
    if (existingPhone) {
      deleteUploadedFile(uploadedFile);
      return res.status(409).json({
        success: false,
        message: "Driver with this phone number already exists",
      });
    }

    // Check duplicate email if provided
    if (driver_email) {
      const existingEmail = await Driver.findOne({ where: { driver_email } });
      if (existingEmail) {
        deleteUploadedFile(uploadedFile);
        return res.status(409).json({
          success: false,
          message: "Driver with this email already exists",
        });
      }
    }

    const rawPassword = password || generateRandomPassword();
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const driver = await Driver.create({
      driver_name,
      driver_phone,
      driver_email: driver_email || null,
      profile_img: profile_img || null,
      password: hashedPassword,
      status: status !== undefined ? status : 1,
      created_at: new Date(),
      updated_at: new Date(),
    });

    const responseData = driver.toJSON();
    delete responseData.password;
    delete responseData.otp;
    delete responseData.otp_exp;

    return res.status(201).json({
      success: true,
      message: "Driver created successfully",
      generated_password: !password ? rawPassword : undefined,
      data: responseData,
    });
  } catch (error) {
    deleteUploadedFile(uploadedFile);
    console.error("Create Driver error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create driver",
      error: error.message,
    });
  }
};

// Shared helper to fetch drivers with optional status, search, and availability filtering
const queryDrivers = async ({
  status,
  search,
  onlyAvailable,
  excludeReserveId = null,
  excludeBookingId = null,
}) => {
  const filter = {};

  if (status !== undefined && status !== "" && status !== "all") {
    filter.status = Number(status);
  }

  if (onlyAvailable) {
    const { allBookedDriverIds } = await getBookedDriverIds({
      excludeReserveId,
      excludeBookingId,
    });
    if (allBookedDriverIds.length > 0) {
      filter.id = { [Op.notIn]: allBookedDriverIds };
    }
  }

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    filter[Op.or] = [
      { driver_name: { [Op.like]: term } },
      { driver_phone: { [Op.like]: term } },
      { driver_email: { [Op.like]: term } },
    ];
  }

  return Driver.findAll({
    where: filter,
    attributes: { exclude: ["password", "otp", "otp_exp"] },
    order: [["id", "DESC"]],
  });
};

// 2. Get All Drivers (?status=...&search=...&available_only=true)
exports.getAllDrivers = async (req, res) => {
  try {
    const {
      status,
      search,
      available_only,
      exclude_assigned,
      exclude_reserve_id,
      exclude_booking_id,
    } = req.query;
    const onlyAvailable =
      available_only === "true" ||
      available_only === "1" ||
      exclude_assigned === "true" ||
      exclude_assigned === "1";

    const drivers = await queryDrivers({
      status,
      search,
      onlyAvailable,
      excludeReserveId: exclude_reserve_id || null,
      excludeBookingId: exclude_booking_id || null,
    });

    return res.status(200).json({
      success: true,
      message: "Drivers fetched successfully",
      total: drivers.length,
      data: drivers,
    });
  } catch (error) {
    console.error("Get all Drivers error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch drivers",
      error: error.message,
    });
  }
};

// 2b. Get Available Drivers (not currently assigned in driver_assign or company_reserve_cars)
exports.getAvailableDrivers = async (req, res) => {
  try {
    const { status = 1, search, exclude_reserve_id, exclude_booking_id } = req.query;
    const drivers = await queryDrivers({
      status,
      search,
      onlyAvailable: true,
      excludeReserveId: exclude_reserve_id || null,
      excludeBookingId: exclude_booking_id || null,
    });

    return res.status(200).json({
      success: true,
      message: "Available drivers fetched successfully",
      total: drivers.length,
      data: drivers,
    });
  } catch (error) {
    console.error("Get available Drivers error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch available drivers",
      error: error.message,
    });
  }
};

// 3. Get Driver by ID
exports.getDriverById = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByPk(id, {
      attributes: { exclude: ["password", "otp", "otp_exp"] },
    });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Driver fetched successfully",
      data: driver,
    });
  } catch (error) {
    console.error("Get Driver by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch driver",
      error: error.message,
    });
  }
};

// 4. Update Driver
exports.updateDriver = async (req, res) => {
  const uploadedFile = getUploadedFile(req);
  try {
    const { id } = req.params;
    const driver_name = req.body.driver_name || req.body.name;
    const driver_phone = req.body.driver_phone || req.body.phone || req.body.phone_number;
    const driver_email = req.body.driver_email || req.body.email;
    const status = req.body.status;
    const password = req.body.password;
    const bodyProfileImg = req.body.profile_img || req.body.image;

    const driver = await Driver.findByPk(id);
    if (!driver) {
      deleteUploadedFile(uploadedFile);
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Check duplicate phone if being updated
    if (driver_phone && driver_phone.trim() !== driver.driver_phone) {
      const existingPhone = await Driver.findOne({
        where: { driver_phone: driver_phone.trim() },
      });
      if (existingPhone) {
        deleteUploadedFile(uploadedFile);
        return res.status(409).json({
          success: false,
          message: "Driver with this phone number already exists",
        });
      }
    }

    // Check duplicate email if being updated
    if (driver_email && driver_email.trim() !== driver.driver_email) {
      const existingEmail = await Driver.findOne({
        where: { driver_email: driver_email.trim() },
      });
      if (existingEmail) {
        deleteUploadedFile(uploadedFile);
        return res.status(409).json({
          success: false,
          message: "Driver with this email already exists",
        });
      }
    }

    const updateFields = {
      updated_at: new Date(),
    };

    if (driver_name !== undefined) updateFields.driver_name = driver_name.trim();
    if (driver_phone !== undefined) updateFields.driver_phone = driver_phone.trim();
    if (driver_email !== undefined) updateFields.driver_email = driver_email.trim() || null;
    if (status !== undefined) updateFields.status = Number(status);
    if (password && password.trim()) {
      updateFields.password = await bcrypt.hash(password.trim(), 10);
    }

    // Handle profile_img update (file upload or body string)
    if (uploadedFile) {
      // Remove old file from uploads directory if exists
      if (driver.profile_img) {
        const oldFilePath = path.join(process.cwd(), "uploads", path.basename(driver.profile_img));
        if (fs.existsSync(oldFilePath)) {
          try {
            fs.unlinkSync(oldFilePath);
          } catch (err) {
            console.error("Failed to delete old profile image:", err.message);
          }
        }
      }
      updateFields.profile_img = uploadedFile.filename;
    } else if (bodyProfileImg !== undefined) {
      updateFields.profile_img = bodyProfileImg ? bodyProfileImg.trim() : null;
    }

    await driver.update(updateFields);

    const updatedData = driver.toJSON();
    delete updatedData.password;
    delete updatedData.otp;
    delete updatedData.otp_exp;

    return res.status(200).json({
      success: true,
      message: "Driver updated successfully",
      data: updatedData,
    });
  } catch (error) {
    deleteUploadedFile(uploadedFile);
    console.error("Update Driver error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update driver",
      error: error.message,
    });
  }
};

// 5. Toggle Driver Status (Active 1 <-> Inactive 0)
exports.toggleDriverStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByPk(id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    const newStatus = driver.status === 1 ? 0 : 1;
    await driver.update({
      status: newStatus,
      updated_at: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Driver status updated successfully",
      data: {
        id: driver.id,
        driver_name: driver.driver_name,
        status: newStatus,
        updated_at: driver.updated_at,
      },
    });
  } catch (error) {
    console.error("Toggle Driver status error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to toggle driver status",
      error: error.message,
    });
  }
};

// 6. Delete Driver
exports.deleteDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByPk(id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    // Delete associated profile image file if exists on disk
    if (driver.profile_img) {
      const filePath = path.join(process.cwd(), "uploads", path.basename(driver.profile_img));
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (err) {
          console.error("Failed to delete driver profile image:", err.message);
        }
      }
    }

    await driver.destroy();

    return res.status(200).json({
      success: true,
      message: "Driver deleted successfully",
    });
  } catch (error) {
    console.error("Delete Driver error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete driver",
      error: error.message,
    });
  }
};
