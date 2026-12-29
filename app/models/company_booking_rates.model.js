const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

// Define the CompanyBookingRates model
const CompanyBookingRates = sequelize.define(
  "CompanyBookingRates",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    booking_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    total_json: {
      type: DataTypes.JSON,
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
    tableName: "company_booking_rates",
    timestamps: false,
  }
);

module.exports = CompanyBookingRates;
