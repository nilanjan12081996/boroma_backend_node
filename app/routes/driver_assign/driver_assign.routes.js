const express = require("express");
const router = express.Router();
const driverAssignController = require("../../controller/driver_assign/driver_assign.controller");
const authCheck = require("../../middleware/authCheck");

router.use(authCheck);

// 1. Create / Assign Driver
router.post("/create", driverAssignController.createDriverAssign);


// 2. Get All Driver Assignments (supports ?booking_id=... & ?assign_transport_id=... & ?status=...)
router.get("/getAll", driverAssignController.getAllDriverAssign);

// 3. Get Assignments for specific Booking
router.get("/by-booking/:booking_id", driverAssignController.getDriverAssignByBookingId);

// 4. Get Single Assignment by ID
router.get("/get/:id", driverAssignController.getDriverAssignById);


// 5. Update Assignment
router.put("/update/:id", driverAssignController.updateDriverAssign);


// 6. Toggle Status (Active 1 <-> Inactive 0)
router.patch("/:id/toggle-status", driverAssignController.toggleDriverAssignStatus);


// 7. Delete Assignment
router.delete("/delete/:id", driverAssignController.deleteDriverAssign);


module.exports = router;
