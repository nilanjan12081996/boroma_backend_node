const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const Company = require("./company.model");
const VehicleInfo = require("./vehicle_info.model");
const Driver = require("./driver.model");

// Define the CompanyReserveCars model
const CompanyReserveCars = sequelize.define(
  "CompanyReserveCars",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    transport_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: VehicleInfo,
        key: "id",
      },
    },
    driver_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      references: {
        model: Driver,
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
    opening_time: {
      type: DataTypes.TIME,
      allowNull: true,
    },
    close_time: {
      type: DataTypes.TIME,
      allowNull: true,
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1, // 1 = active, 0 = inactive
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
    tableName: "company_reserve_cars",
    timestamps: false,
  }
);

// Associations
CompanyReserveCars.belongsTo(VehicleInfo, {
  foreignKey: "transport_id",
  as: "vehicle",
});
VehicleInfo.hasMany(CompanyReserveCars, {
  foreignKey: "transport_id",
  as: "companyReservations",
});

CompanyReserveCars.belongsTo(Driver, {
  foreignKey: "driver_id",
  as: "driver",
});
Driver.hasMany(CompanyReserveCars, {
  foreignKey: "driver_id",
  as: "companyReservations",
});

CompanyReserveCars.belongsTo(Company, {
  foreignKey: "company_id",
  as: "company",
});
Company.hasMany(CompanyReserveCars, {
  foreignKey: "company_id",
  as: "reservedCars",
});

module.exports = CompanyReserveCars;
