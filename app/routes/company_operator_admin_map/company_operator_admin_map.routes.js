const express = require("express");
const router = express.Router();
const companyOperatorAdminMapController = require("../../controller/company_operator_admin_map/company_operator_admin_map.controller");
const authCheck = require("../../middleware/authCheck");
const checkRole = require("../../middleware/checkRole");

router.use(authCheck, checkRole("SUPERADMIN"));

// Assign single or multiple operator admins to a company
router.post("/create", companyOperatorAdminMapController.createCompanyOperatorAdminMap);

// Show all companies with their multiple operator admins
router.get(
  "/companies-with-operators",
  companyOperatorAdminMapController.getAllCompaniesWithOperatorAdmins
);

// Show a specific company with its multiple operator admins
router.get(
  "/company/:company_id",
  companyOperatorAdminMapController.getCompanyWithOperatorAdmins
);

// Get all raw mappings (supports ?company_id=...&operator_admin_id=...&status=...)
router.get("/get-all", companyOperatorAdminMapController.getAllCompanyOperatorAdminMaps);
router.get("/getAll", companyOperatorAdminMapController.getAllCompanyOperatorAdminMaps);

// Get single mapping by ID
router.get("/get/:id", companyOperatorAdminMapController.getCompanyOperatorAdminMapById);

// Update mapping by ID
router.put("/update/:id", companyOperatorAdminMapController.updateCompanyOperatorAdminMap);
router.patch("/update/:id", companyOperatorAdminMapController.updateCompanyOperatorAdminMap);

// Toggle mapping status (1 <-> 0)
router.patch(
  "/toggle-status/:id",
  companyOperatorAdminMapController.toggleCompanyOperatorAdminMapStatus
);

// Delete mapping by ID or unassign by company & operator_admin_id
router.delete("/delete/:id", companyOperatorAdminMapController.deleteCompanyOperatorAdminMap);
router.delete(
  "/unassign/:company_id/:operator_admin_id",
  companyOperatorAdminMapController.unassignOperatorAdminFromCompany
);

module.exports = router;
