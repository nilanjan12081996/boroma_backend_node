const express = require("express");
const router = express.Router();
const companyReserveCarsController = require("../../controller/company_reserve_cars/company_reserve_cars.controller");
const authCheck = require("../../middleware/authCheck");

router.use(authCheck);

// Create a company reserved car record
router.post("/create", companyReserveCarsController.createCompanyReserveCar);

// Get all company reserved cars (supports ?company_id=&transport_id=&status=&search=)
router.get("/getAll", companyReserveCarsController.getAllCompanyReserveCars);


// Get reserved cars by company ID
router.get("/company/:company_id", companyReserveCarsController.getCompanyReserveCarsByCompanyId);

// Get single company reserved car by ID
router.get("/get/:id", companyReserveCarsController.getCompanyReserveCarById);


// Update company reserved car by ID
router.put("/update/:id", companyReserveCarsController.updateCompanyReserveCar);
//router.patch("/update/:id", companyReserveCarsController.updateCompanyReserveCar);

// Toggle status (1 <-> 0)
router.patch("/toggle-status/:id", companyReserveCarsController.toggleCompanyReserveCarStatus);


// Delete company reserved car by ID
router.delete("/delete/:id", companyReserveCarsController.deleteCompanyReserveCar);


module.exports = router;
