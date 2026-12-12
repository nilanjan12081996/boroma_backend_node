
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const CompanyReserveCars = require("./company_reserve_cars.model");
const VehicleInfo = require("./vehicle_info.model");

// Define the ReplaceCar model
const ReplaceCar = sequelize.define(
  "ReplaceCar",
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
    transport_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: VehicleInfo,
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
    tableName: "replace_car",
    timestamps: false,
  }
);

// Associations
ReplaceCar.belongsTo(CompanyReserveCars, {
  foreignKey: "company_reserve_id",
  as: "companyReserve",
});
CompanyReserveCars.hasMany(ReplaceCar, {
  foreignKey: "company_reserve_id",
  as: "replaceCars",
});

ReplaceCar.belongsTo(VehicleInfo, {
  foreignKey: "transport_id",
  as: "vehicle",
});
VehicleInfo.hasMany(ReplaceCar, {
  foreignKey: "transport_id",
  as: "replaceCars",
});

module.exports = ReplaceCar;
