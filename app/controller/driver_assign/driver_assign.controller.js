const { Op } = require("sequelize");
const DriverAssign = require("../../models/driver_assign.model");
const BookingDetails = require("../../models/booking_details.model");
const BookingAssignTransport = require("../../models/booking_assign_transport.model");
const VehicleInfo = require("../../models/vehicle_info.model");
const Driver = require("../../models/driver.model");

// Common associations to include
const includeRelations = [
  {
    model: BookingDetails,
    as: "booking",
  },
  {
    model: BookingAssignTransport,
    as: "assignedTransport",
    include: [
      {
        model: VehicleInfo,
        as: "vehicle",
      },
    ],
  },
  {
    model: Driver,
    as: "driver",
    attributes: ["id", "driver_name", "driver_phone", "driver_email", "profile_img", "status"],
  },
];

// 1. Create / Assign Driver (1 driver per assigned transport; updates if already assigned)
exports.createDriverAssign = async (req, res) => {
  try {
    const { booking_id, assign_transport_id, driver_id, status } = req.body;

    if (!booking_id) {
      return res.status(400).json({
        success: false,
        message: "booking_id is required",
      });
    }

    if (!assign_transport_id) {
      return res.status(400).json({
        success: false,
        message: "assign_transport_id is required",
      });
    }

    if (!driver_id) {
      return res.status(400).json({
        success: false,
        message: "driver_id is required",
      });
    }

    // Verify Booking exists
    const booking = await BookingDetails.findByPk(booking_id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `Booking with ID ${booking_id} not found`,
      });
    }

    // Verify AssignTransport exists and belongs to the booking
    const assignedTransport = await BookingAssignTransport.findByPk(assign_transport_id);
    if (!assignedTransport) {
      return res.status(404).json({
        success: false,
        message: `Assigned transport with ID ${assign_transport_id} not found`,
      });
    }

    if (Number(assignedTransport.booking_id) !== Number(booking_id)) {
      return res.status(400).json({
        success: false,
        message: "assign_transport_id does not belong to the specified booking_id",
      });
    }

    // Verify Driver exists
    const driver = await Driver.findByPk(driver_id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: `Driver with ID ${driver_id} not found`,
      });
    }

    // Prevent assigning a driver who is already assigned in driver_assign (same or another booking)
    const driverUsedElsewhere = await DriverAssign.findOne({
      where: {
        driver_id,
        assign_transport_id: { [Op.ne]: assign_transport_id },
      },
    });

    if (driverUsedElsewhere) {
      return res.status(409).json({
        success: false,
        message:
          Number(driverUsedElsewhere.booking_id) === Number(booking_id)
            ? "This driver is already assigned to another vehicle in this booking"
            : "This driver is already assigned to another booking",
      });
    }

    // Enforce 1 driver per vehicle: update existing record if present, else create
    const existingAssignment = await DriverAssign.findOne({
      where: { booking_id, assign_transport_id },
    });

    const nextStatus = status !== undefined ? Number(status) : 1;

    if (existingAssignment) {
      await existingAssignment.update({
        driver_id,
        status: nextStatus,
        updated_at: new Date(),
      });

      const updatedFull = await DriverAssign.findByPk(existingAssignment.id, {
        include: includeRelations,
      });

      return res.status(200).json({
        success: true,
        message: "Driver assignment updated successfully",
        data: updatedFull,
      });
    }

    const assignment = await DriverAssign.create({
      booking_id,
      assign_transport_id,
      driver_id,
      status: nextStatus,
      created_at: new Date(),
      updated_at: new Date(),
    });

    const fullAssignment = await DriverAssign.findByPk(assignment.id, {
      include: includeRelations,
    });

    return res.status(201).json({
      success: true,
      message: "Driver assigned successfully",
      data: fullAssignment,
    });
  } catch (error) {
    console.error("Create DriverAssign Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to assign driver",
      error: error.message,
    });
  }
};

// 2. Get All Driver Assignments (supports ?booking_id=... & ?assign_transport_id=... & ?status=...)
exports.getAllDriverAssign = async (req, res) => {
  try {
    const { booking_id, assign_transport_id, status } = req.query;
    const filter = {};

    if (booking_id) filter.booking_id = booking_id;
    if (assign_transport_id) filter.assign_transport_id = assign_transport_id;
    if (status !== undefined) filter.status = Number(status);

    const assignments = await DriverAssign.findAll({
      where: filter,
      include: includeRelations,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Driver assignments fetched successfully",
      total: assignments.length,
      data: assignments,
    });
  } catch (error) {
    console.error("Get All DriverAssign Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch driver assignments",
      error: error.message,
    });
  }
};

// 3. Get Driver Assignment by ID
exports.getDriverAssignById = async (req, res) => {
  try {
    const { id } = req.params;

    const assignment = await DriverAssign.findByPk(id, {
      include: includeRelations,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Driver assignment not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Driver assignment fetched successfully",
      data: assignment,
    });
  } catch (error) {
    console.error("Get DriverAssign by ID Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch driver assignment",
      error: error.message,
    });
  }
};

// 4. Get Driver Assignment by Booking ID
exports.getDriverAssignByBookingId = async (req, res) => {
  try {
    const { booking_id } = req.params;

    const assignments = await DriverAssign.findAll({
      where: { booking_id },
      include: includeRelations,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Driver assignments for booking fetched successfully",
      total: assignments.length,
      data: assignments,
    });
  } catch (error) {
    console.error("Get DriverAssign by Booking ID Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch driver assignments for booking",
      error: error.message,
    });
  }
};

// 5. Update Driver Assignment
exports.updateDriverAssign = async (req, res) => {
  try {
    const { id } = req.params;
    const { booking_id, assign_transport_id, driver_id, status } = req.body;

    const assignment = await DriverAssign.findByPk(id);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Driver assignment not found",
      });
    }

    const nextBookingId = booking_id !== undefined ? booking_id : assignment.booking_id;
    const nextTransportAssignId =
      assign_transport_id !== undefined ? assign_transport_id : assignment.assign_transport_id;

    // Verify Booking exists if changed
    if (booking_id && Number(booking_id) !== Number(assignment.booking_id)) {
      const booking = await BookingDetails.findByPk(booking_id);
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: `Booking with ID ${booking_id} not found`,
        });
      }
    }

    // Verify AssignTransport exists if changed
    if (
      assign_transport_id &&
      Number(assign_transport_id) !== Number(assignment.assign_transport_id)
    ) {
      const assignedTransport = await BookingAssignTransport.findByPk(assign_transport_id);
      if (!assignedTransport) {
        return res.status(404).json({
          success: false,
          message: `Assigned transport with ID ${assign_transport_id} not found`,
        });
      }
    }

    // Verify Driver exists & isn't assigned to another vehicle in the same booking
    if (driver_id !== undefined && driver_id !== null) {
      const driver = await Driver.findByPk(driver_id);
      if (!driver) {
        return res.status(404).json({
          success: false,
          message: `Driver with ID ${driver_id} not found`,
        });
      }

      const driverUsedElsewhere = await DriverAssign.findOne({
        where: {
          driver_id,
          id: { [Op.ne]: id },
        },
      });

      if (driverUsedElsewhere) {
        return res.status(409).json({
          success: false,
          message:
            Number(driverUsedElsewhere.booking_id) === Number(nextBookingId)
              ? "This driver is already assigned to another vehicle in this booking"
              : "This driver is already assigned to another booking",
        });
      }
    }

    await assignment.update({
      booking_id: nextBookingId,
      assign_transport_id: nextTransportAssignId,
      driver_id: driver_id !== undefined ? driver_id : assignment.driver_id,
      status: status !== undefined ? Number(status) : assignment.status,
      updated_at: new Date(),
    });

    const updatedAssignment = await DriverAssign.findByPk(id, {
      include: includeRelations,
    });

    return res.status(200).json({
      success: true,
      message: "Driver assignment updated successfully",
      data: updatedAssignment,
    });
  } catch (error) {
    console.error("Update DriverAssign Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update driver assignment",
      error: error.message,
    });
  }
};

// 6. Toggle Status (Active 1 <-> Inactive 0)
exports.toggleDriverAssignStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const assignment = await DriverAssign.findByPk(id);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Driver assignment not found",
      });
    }

    const newStatus = assignment.status === 1 ? 0 : 1;

    await assignment.update({
      status: newStatus,
      updated_at: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Driver assignment status updated successfully",
      data: {
        id: assignment.id,
        status: newStatus,
        updated_at: assignment.updated_at,
      },
    });
  } catch (error) {
    console.error("Toggle DriverAssign Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to toggle driver assignment status",
      error: error.message,
    });
  }
};

// 7. Delete Driver Assignment
exports.deleteDriverAssign = async (req, res) => {
  try {
    const { id } = req.params;

    const assignment = await DriverAssign.findByPk(id);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Driver assignment not found",
      });
    }

    await assignment.destroy();

    return res.status(200).json({
      success: true,
      message: "Driver assignment deleted successfully",
    });
  } catch (error) {
    console.error("Delete DriverAssign Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete driver assignment",
      error: error.message,
    });
  }
};
