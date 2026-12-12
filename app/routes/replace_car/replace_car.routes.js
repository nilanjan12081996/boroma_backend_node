const express = require("express");
const router = express.Router();
const replaceCarController = require("../../controller/replace_car/replace_car.controller");
const authCheck = require("../../middleware/authCheck");

router.use(authCheck);

// Available vehicles for replacement (excludes vehicles booked in fixed, demand, or overlapping replacements)
router.get("/available-transports", replaceCarController.getAvailableTransports);
router.get("/available-vehicles", replaceCarController.getAvailableTransports);

// Create a replacement car record for a fixed booking
router.post("/create", replaceCarController.createReplaceCar);

// Get all replacement cars (supports ?company_reserve_id=&company_id=&transport_id=&status=&active_on=&current=&search=)
router.get("/getAll", replaceCarController.getAllReplaceCars);

// Get replacement cars by fixed booking ID (company_reserve_id)
router.get("/reserve/:company_reserve_id", replaceCarController.getReplaceCarsByReserveId);
router.get("/company-reserve/:company_reserve_id", replaceCarController.getReplaceCarsByReserveId);

// Get replacement cars by company ID
router.get("/company/:company_id", replaceCarController.getReplaceCarsByCompanyId);

// Get single replacement car by ID
router.get("/get/:id", replaceCarController.getReplaceCarById);

// Update replacement car by ID
router.put("/update/:id", replaceCarController.updateReplaceCar);

// Toggle status (1 <-> 0)
router.patch("/toggle-status/:id", replaceCarController.toggleReplaceCarStatus);

// Delete replacement car by ID
router.delete("/delete/:id", replaceCarController.deleteReplaceCar);

module.exports = router;
