const express = require("express");
const router = express.Router();
const companyBookingRatesController = require("../../controller/company_booking_rates/company_booking_rates.controller");
const authCheck = require("../../middleware/authCheck");

router.use(authCheck);

// Create a fixed booking rate record
router.post("/create", companyBookingRatesController.createCompanyBookingRate);

// Get all fixed booking rates (supports ?booking_id=&company_id=&status=)
router.get("/getAll", companyBookingRatesController.getAllCompanyBookingRates);

// Get rates by fixed booking ID (company_reserve_cars.id)
router.get("/booking/:booking_id", companyBookingRatesController.getCompanyBookingRatesByBookingId);

// Get rates by company ID
router.get("/company/:company_id", companyBookingRatesController.getCompanyBookingRatesByCompanyId);

// Get single booking rate by ID
router.get("/get/:id", companyBookingRatesController.getCompanyBookingRateById);

// Update booking rate by ID
router.put("/update/:id", companyBookingRatesController.updateCompanyBookingRate);

// Toggle status (1 <-> 0)
router.patch("/toggle-status/:id", companyBookingRatesController.toggleCompanyBookingRateStatus);

// Delete booking rate by ID
router.delete("/delete/:id", companyBookingRatesController.deleteCompanyBookingRate);

module.exports = router;
