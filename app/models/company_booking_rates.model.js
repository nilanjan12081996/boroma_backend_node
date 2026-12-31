const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const CompanyReserveCars = require("./company_reserve_cars.model");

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
      references: {
        model: CompanyReserveCars,
        key: "id",
      },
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

// Associations (booking_id links to fixed booking / company_reserve_cars)
CompanyBookingRates.belongsTo(CompanyReserveCars, {
  foreignKey: "booking_id",
  as: "companyReserve",
});
CompanyReserveCars.hasMany(CompanyBookingRates, {
  foreignKey: "booking_id",
  as: "bookingRates",
});

module.exports = CompanyBookingRates;
