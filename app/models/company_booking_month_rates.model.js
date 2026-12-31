const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const CompanyReserveCars = require("./company_reserve_cars.model");

// Define the CompanyBookingMonthRates model
const CompanyBookingMonthRates = sequelize.define(
  "CompanyBookingMonthRates",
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
    month: {
      type: DataTypes.TINYINT,
      allowNull: false,
    },
    year: {
      type: DataTypes.INTEGER,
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
    tableName: "company_booking_month_rates",
    timestamps: false,
  }
);

// Associations (booking_id links to fixed booking / company_reserve_cars)
CompanyBookingMonthRates.belongsTo(CompanyReserveCars, {
  foreignKey: "booking_id",
  as: "companyReserve",
});
CompanyReserveCars.hasMany(CompanyBookingMonthRates, {
  foreignKey: "booking_id",
  as: "bookingMonthRates",
});

module.exports = CompanyBookingMonthRates;
