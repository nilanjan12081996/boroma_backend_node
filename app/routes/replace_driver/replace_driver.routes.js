const express = require("express");
const router = express.Router();
const replaceDriverController = require("../../controller/replace_driver/replace_driver.controller");
const authCheck = require("../../middleware/authCheck");

router.use(authCheck);

// Available drivers for replacement (excludes drivers booked in fixed, demand, or overlapping replacements)
router.get("/available-drivers", replaceDriverController.getAvailableDrivers);

// Create a replacement driver record for a fixed booking
router.post("/create", replaceDriverController.createReplaceDriver);
router.post("/save", replaceDriverController.createReplaceDriver);

// Get all replacement drivers (supports ?company_reserve_id=&company_id=&driver_id=&status=&active_on=&current=&search=)
router.get("/getAll", replaceDriverController.getAllReplaceDrivers);
router.get("/get", replaceDriverController.getAllReplaceDrivers);

// Get replacement drivers by fixed booking ID (company_reserve_id)
router.get("/reserve/:company_reserve_id", replaceDriverController.getReplaceDriversByReserveId);
router.get("/company-reserve/:company_reserve_id", replaceDriverController.getReplaceDriversByReserveId);

// Get replacement drivers by company ID
router.get("/company/:company_id", replaceDriverController.getReplaceDriversByCompanyId);

// Get single replacement driver by ID
router.get("/get/:id", replaceDriverController.getReplaceDriverById);

// Update replacement driver by ID
router.put("/update/:id", replaceDriverController.updateReplaceDriver);
router.patch("/update/:id", replaceDriverController.updateReplaceDriver);

// Toggle status (1 <-> 0)
router.patch("/toggle-status/:id", replaceDriverController.toggleReplaceDriverStatus);

// Delete replacement driver by ID
router.delete("/delete/:id", replaceDriverController.deleteReplaceDriver);

module.exports = router;
