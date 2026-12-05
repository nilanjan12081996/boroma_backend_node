const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const Company = require("./company.model");
const CompanyOperatorAdmin = require("./company_operator_admin.model");

// Define CompanyOperatorAdminMap Model
const CompanyOperatorAdminMap = sequelize.define(
  "CompanyOperatorAdminMap",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    operator_admin_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: CompanyOperatorAdmin,
        key: "id",
      },
    },

    company_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: Company,
        key: "id",
      },
    },

    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
    },

    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "company_operator_admin_map",
    timestamps: false,
  }
);

// Associations
CompanyOperatorAdminMap.belongsTo(Company, {
  foreignKey: "company_id",
  as: "company",
});

CompanyOperatorAdminMap.belongsTo(CompanyOperatorAdmin, {
  foreignKey: "operator_admin_id",
  as: "operatorAdmin",
});

Company.hasMany(CompanyOperatorAdminMap, {
  foreignKey: "company_id",
  as: "operatorAdminMappings",
});

CompanyOperatorAdmin.hasMany(CompanyOperatorAdminMap, {
  foreignKey: "operator_admin_id",
  as: "companyMappings",
});

// Many-to-Many: Company <-> CompanyOperatorAdmin
Company.belongsToMany(CompanyOperatorAdmin, {
  through: CompanyOperatorAdminMap,
  foreignKey: "company_id",
  otherKey: "operator_admin_id",
  as: "operatorAdmins",
});

CompanyOperatorAdmin.belongsToMany(Company, {
  through: CompanyOperatorAdminMap,
  foreignKey: "operator_admin_id",
  otherKey: "company_id",
  as: "companies",
});

module.exports = CompanyOperatorAdminMap;
