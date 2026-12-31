const express = require("express");
const router = express.Router();
const companyBookingMonthRatesController = require("../../controller/company_booking_month_rates/company_booking_month_rates.controller");
const authCheck = require("../../middleware/authCheck");

router.use(authCheck);

// Create a fixed booking monthly rate record
router.post("/create", companyBookingMonthRatesController.createCompanyBookingMonthRate);

// Get all fixed booking monthly rates (supports ?booking_id=&company_id=&month=&year=&status=)
router.get("/getAll", companyBookingMonthRatesController.getAllCompanyBookingMonthRates);

// Get monthly rates by fixed booking ID (company_reserve_cars.id)
router.get("/booking/:booking_id", companyBookingMonthRatesController.getCompanyBookingMonthRatesByBookingId);

// Get monthly rates by company ID
router.get("/company/:company_id", companyBookingMonthRatesController.getCompanyBookingMonthRatesByCompanyId);

// Get single monthly rate by ID
router.get("/get/:id", companyBookingMonthRatesController.getCompanyBookingMonthRateById);

// Update monthly rate by ID
router.put("/update/:id", companyBookingMonthRatesController.updateCompanyBookingMonthRate);

// Toggle status (1 <-> 0)
router.patch("/toggle-status/:id", companyBookingMonthRatesController.toggleCompanyBookingMonthRateStatus);

// Delete monthly rate by ID
router.delete("/delete/:id", companyBookingMonthRatesController.deleteCompanyBookingMonthRate);

module.exports = router;
