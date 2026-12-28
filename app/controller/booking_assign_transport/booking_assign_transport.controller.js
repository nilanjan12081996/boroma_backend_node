const { Op } = require("sequelize");
const { sequelize } = require("../../config/db");
const BookingAssignTransport = require("../../models/booking_assign_transport.model");
const BookingDetails = require("../../models/booking_details.model");
const VehicleInfo = require("../../models/vehicle_info.model");
const Category = require("../../models/category.model");
const CategoryVehicalMap = require("../../models/category_vehical_map.model");
const Guest = require("../../models/guest.model");
const DriverAssign = require("../../models/driver_assign.model");
const Driver = require("../../models/driver.model");
const {
  getBookedVehicleIds,
  checkVehicleConflict,
} = require("../../utils/fleetAvailability");

const assignmentInclude = [
  {
    model: BookingDetails,
    as: "booking",
    include: [{ model: Guest, as: "guest" }],
  },
  {
    model: VehicleInfo,
    as: "vehicle",
    attributes: ["id", "vehicle_no", "no_of_seat", "insourcing", "status"],
  },
  {
    model: DriverAssign,
    as: "driverAssignments",
    required: false,
    include: [
      {
        model: Driver,
        as: "driver",
        attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
      },
    ],
  },
];

const resolveVehicleTransportType = (vehicle, requestedType) => {
  if (requestedType && String(requestedType).trim()) {
    return String(requestedType).trim();
  }
  if (vehicle?.categories && vehicle.categories.length > 0) {
    const cat =
      vehicle.categories.find(
        (c) =>
          (c.short_name || "").toLowerCase() === "car_type" ||
          (c.short_name || "").toLowerCase() === "bus_type"
      ) || vehicle.categories[0];
    return cat ? cat.category_name : null;
  }
  return null;
};

/**
 * 1. Get Available Transports / Vehicles
 * URL: GET /api/booking-assign/available-transports
 * Query params: ?booking_id=... or ?vehicle_type=...&transport_type=...&min_seats=...
 *
 * Shows all active vehicles with their vehicle_type / transport_type categories,
 * optionally filtered to match a specific booking.
 */

exports.getAvailableTransports = async (req, res) => {
  try {
    const {
      booking_id,
      exclude_booking_id,
      vehicle_type,
      transport_type,
      min_seats,
    } = req.query;

    let targetVehicleType = vehicle_type;
    let targetMinSeats = min_seats ? parseInt(min_seats, 10) : null;

    // If booking_id is provided, automatically fetch the booking's requirements
    if (booking_id) {
      const booking = await BookingDetails.findByPk(booking_id, {
        include: [
          { model: Category, as: "vehicleType" },
          { model: Category, as: "transportType" },
        ],
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: `Booking with ID ${booking_id} not found`,
        });
      }

      if (!targetVehicleType && booking.vehicle_type) {
        targetVehicleType = booking.vehicle_type;
      }
      if (!targetMinSeats && booking.seat_require) {
        targetMinSeats = booking.seat_require;
      }
    }

    const vehicleWhere = { status: 1 };
    if (targetMinSeats) {
      vehicleWhere.no_of_seat = { [Op.gte]: targetMinSeats };
    }

    const { allBookedVehicleIds } = await getBookedVehicleIds({
      excludeBookingId: exclude_booking_id || booking_id || null,
    });
    if (allBookedVehicleIds.length > 0) {
      vehicleWhere.id = { [Op.notIn]: allBookedVehicleIds };
    }

    // Category filter if vehicle_type / category_id is specified
    const categoryInclude = {
      model: Category,
      as: "categories",
      through: { attributes: [] },
      attributes: ["id", "category_name", "short_name", "status"],
    };

    if (targetVehicleType) {
      categoryInclude.where = { id: targetVehicleType };
    }

    const availableVehicles = await VehicleInfo.findAll({
      where: vehicleWhere,
      include: [categoryInclude],
      order: [["no_of_seat", "ASC"]],
    });

    // Format response cleanly with resolved transport_type & vehicle_type
    const formatted = availableVehicles.map((v) => {
      const cats = v.categories || [];
      const transCat = cats.find(
        (c) => (c.short_name || "").toLowerCase() === "transport_type"
      );
      const vehicleCat = cats.find(
        (c) => (c.short_name || "").toLowerCase() === "car_type" || (c.short_name || "").toLowerCase() === "bus_type"
      );

      return {
        transport_id: v.id,
        vehicle_no: v.vehicle_no,
        no_of_seat: v.no_of_seat,
        insourcing: v.insourcing,
        status: v.status,
        transport_type: transCat ? transCat.category_name : null,
        vehicle_type: vehicleCat ? vehicleCat.category_name : null,
        categories: cats,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Available transports fetched successfully",
      total: formatted.length,
      data: formatted,
    });
  } catch (error) {
    console.error("Get Available Transports Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch available transports",
      error: error.message,
    });
  }
};

/**
 * 2. Assign Transport(s) to Booking
 * URL: POST /api/booking-assign/assign
 * Headers: Authorization: Bearer <Admin_JWT_Token>
 *
 * Supports:
 * 1) Single vehicle (draft status=0 or active status=1):
 *    { "booking_id": 1, "transport_id": 5, "transport_type": "SEDAN", "status": 0 }
 * 2) Multiple vehicles for a single booking:
 *    { "booking_id": 1, "transports": [{ "transport_id": 5, "transport_type": "SEDAN" }], "status": 1 }
 */
exports.assignTransport = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { booking_id, transport_id, transport_type, transports, status, is_allot } = req.body;

    // --- Validations ---
    if (!booking_id) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "booking_id is required",
      });
    }

    const isArrayMode = Array.isArray(transports);
    if (!isArrayMode && !transport_id) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "transport_id or transports array is required",
      });
    }

    if (isArrayMode && transports.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "At least one vehicle is required in transports",
      });
    }

    const targetStatus =
      status !== undefined
        ? Number(status)
        : is_allot !== undefined
          ? Number(is_allot)
            ? 1
            : 0
          : 1;

    // 1. Get logged-in Admin's info from token
    const approved_by = req.user?.id || null;
    const approved_type = req.user?.role || req.user?.user_type || "ADMIN";

    // 2. Verify Booking exists
    const booking = await BookingDetails.findByPk(booking_id, { transaction: t });
    if (!booking) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: `Booking with ID ${booking_id} not found`,
      });
    }

    if (isArrayMode) {
      // Deduplicate incoming vehicles by transport_id
      const uniqueTransportsMap = new Map();
      for (const item of transports) {
        if (!item?.transport_id) {
          await t.rollback();
          return res.status(400).json({
            success: false,
            message: "Each entry in transports must include transport_id",
          });
        }
        uniqueTransportsMap.set(Number(item.transport_id), item);
      }

      const incomingItems = Array.from(uniqueTransportsMap.values());
      const incomingTransportIds = incomingItems.map((item) => Number(item.transport_id));

      // Remove any previously drafted/assigned vehicles for this booking that were removed in UI
      const existingAll = await BookingAssignTransport.findAll({
        where: { booking_id },
        transaction: t,
      });

      const staleIds = existingAll
        .filter((row) => !incomingTransportIds.includes(Number(row.transport_id)))
        .map((row) => row.id);

      if (staleIds.length > 0) {
        await DriverAssign.destroy({
          where: { assign_transport_id: staleIds },
          transaction: t,
        });
        await BookingAssignTransport.destroy({
          where: { id: staleIds },
          transaction: t,
        });
      }

      for (const item of incomingItems) {
        const vehicle = await VehicleInfo.findByPk(item.transport_id, {
          include: [{ model: Category, as: "categories", through: { attributes: [] } }],
          transaction: t,
        });

        if (!vehicle) {
          await t.rollback();
          return res.status(404).json({
            success: false,
            message: `Transport / Vehicle with ID ${item.transport_id} not found`,
          });
        }

        const vehicleConflict = await checkVehicleConflict(item.transport_id, {
          targetMode: "demand",
          excludeBookingId: booking_id,
          transaction: t,
        });
        if (vehicleConflict) {
          await t.rollback();
          return res.status(409).json({
            success: false,
            message: `${vehicle.vehicle_no}: ${vehicleConflict.message}`,
          });
        }

        const finalTransportType = resolveVehicleTransportType(vehicle, item.transport_type);

        const existing = await BookingAssignTransport.findOne({
          where: { booking_id, transport_id: item.transport_id },
          transaction: t,
        });

        if (existing) {
          await existing.update(
            {
              transport_type: finalTransportType,
              approved_by,
              approved_type,
              status: targetStatus,
              updated_at: new Date(),
            },
            { transaction: t }
          );
        } else {
          await BookingAssignTransport.create(
            {
              booking_id,
              transport_id: item.transport_id,
              transport_type: finalTransportType,
              approved_by,
              approved_type,
              status: targetStatus,
              created_at: new Date(),
              updated_at: new Date(),
            },
            { transaction: t }
          );
        }
      }

      if (targetStatus === 1) {
        await booking.update({ status: 2 }, { transaction: t });
      } else if (Number(booking.status) === 2) {
        await booking.update({ status: 1 }, { transaction: t });
      }

      await t.commit();

      const allAssignments = await BookingAssignTransport.findAll({
        where: { booking_id },
        include: assignmentInclude,
        order: [["id", "ASC"]],
      });

      return res.status(200).json({
        success: true,
        message: "Transports allotted successfully to booking",
        total: allAssignments.length,
        data: allAssignments,
      });
    }

    // --- Single transport mode (used for per-row draft status=0 before driver assign, or single allot) ---
    const vehicle = await VehicleInfo.findByPk(transport_id, {
      include: [{ model: Category, as: "categories", through: { attributes: [] } }],
      transaction: t,
    });

    if (!vehicle) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: `Transport / Vehicle with ID ${transport_id} not found`,
      });
    }

    const vehicleConflict = await checkVehicleConflict(transport_id, {
      targetMode: "demand",
      excludeBookingId: booking_id,
      transaction: t,
    });
    if (vehicleConflict) {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: `${vehicle.vehicle_no}: ${vehicleConflict.message}`,
      });
    }

    const finalTransportType = resolveVehicleTransportType(vehicle, transport_type);

    let assignment = await BookingAssignTransport.findOne({
      where: { booking_id, transport_id },
      transaction: t,
    });

    if (assignment) {
      // Preserve status=1 if already allotted and a draft driver-assign call arrives for the same vehicle
      const nextStatus =
        targetStatus === 0 && Number(assignment.status) === 1 ? 1 : targetStatus;

      await assignment.update(
        {
          transport_type: finalTransportType,
          approved_by,
          approved_type,
          status: nextStatus,
          updated_at: new Date(),
        },
        { transaction: t }
      );
    } else {
      assignment = await BookingAssignTransport.create(
        {
          booking_id,
          transport_id,
          transport_type: finalTransportType,
          approved_by,
          approved_type,
          status: targetStatus,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction: t }
      );
    }

    if (targetStatus === 1) {
      await booking.update({ status: 2 }, { transaction: t });
    }

    await t.commit();

    const completeAssignment = await BookingAssignTransport.findByPk(assignment.id, {
      include: assignmentInclude,
    });

    return res.status(200).json({
      success: true,
      message:
        targetStatus === 0
          ? "Transport draft saved for booking"
          : "Transport assigned successfully to booking",
      data: completeAssignment,
    });
  } catch (error) {
    await t.rollback();
    console.error("Assign Transport Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while assigning transport",
      error: error.message,
    });
  }
};

/**
 * 3. Get All Assigned Transports
 * URL: GET /api/booking-assign/get
 */
exports.getAllAssignedTransports = async (req, res) => {
  try {
    const { booking_id, status } = req.query;
    const where = {};

    if (booking_id) where.booking_id = booking_id;
    if (status !== undefined) where.status = Number(status);

    const assignments = await BookingAssignTransport.findAll({
      where,
      include: assignmentInclude,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Assigned transports fetched successfully",
      total: assignments.length,
      data: assignments,
    });
  } catch (error) {
    console.error("Get All Assigned Transports Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned transports",
      error: error.message,
    });
  }
};

/**
 * 4. Get All Assigned Transports by Booking ID
 * URL: GET /api/booking-assign/by-booking/:booking_id
 */
exports.getAssignedTransportByBookingId = async (req, res) => {
  try {
    const { booking_id } = req.params;

    const assignments = await BookingAssignTransport.findAll({
      where: { booking_id },
      include: assignmentInclude,
      order: [["id", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      message:
        assignments.length > 0
          ? "Assigned transports fetched successfully"
          : `No transport assigned yet for booking ID ${booking_id}`,
      total: assignments.length,
      data: assignments,
    });
  } catch (error) {
    console.error("Get Assigned Transport Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned transport",
      error: error.message,
    });
  }
};
