const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const CompanyReserveCars = require("./company_reserve_cars.model");
const Driver = require("./driver.model");

// Define the ReplaceDriver model
const ReplaceDriver = sequelize.define(
  "ReplaceDriver",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    company_reserve_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: CompanyReserveCars,
        key: "id",
      },
    },
    driver_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: Driver,
        key: "id",
      },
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
      defaultValue: 1, // 1 = active, 0 = inactive / expired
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
    tableName: "replace_driver",
    timestamps: false,
  }
);

// Associations
ReplaceDriver.belongsTo(CompanyReserveCars, {
  foreignKey: "company_reserve_id",
  as: "companyReserve",
});
CompanyReserveCars.hasMany(ReplaceDriver, {
  foreignKey: "company_reserve_id",
  as: "replaceDrivers",
});

ReplaceDriver.belongsTo(Driver, {
  foreignKey: "driver_id",
  as: "driver",
});
Driver.hasMany(ReplaceDriver, {
  foreignKey: "driver_id",
  as: "replaceDrivers",
});

module.exports = ReplaceDriver;
