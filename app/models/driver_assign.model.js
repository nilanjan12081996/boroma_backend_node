const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const BookingDetails = require("./booking_details.model");
const BookingAssignTransport = require("./booking_assign_transport.model");
const Driver = require("./driver.model");

// Define DriverAssign Model
const DriverAssign = sequelize.define(
  "DriverAssign",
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
        model: BookingDetails,
        key: "id",
      },
    },

    assign_transport_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: BookingAssignTransport,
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
    tableName: "driver_assign",
    timestamps: false,
  }
);

// Associations
DriverAssign.belongsTo(BookingDetails, {
  foreignKey: "booking_id",
  as: "booking",
});

BookingDetails.hasMany(DriverAssign, {
  foreignKey: "booking_id",
  as: "driverAssignments",
});

DriverAssign.belongsTo(BookingAssignTransport, {
  foreignKey: "assign_transport_id",
  as: "assignedTransport",
});

BookingAssignTransport.hasMany(DriverAssign, {
  foreignKey: "assign_transport_id",
  as: "driverAssignments",
});

DriverAssign.belongsTo(Driver, {
  foreignKey: "driver_id",
  as: "driver",
});

Driver.hasMany(DriverAssign, {
  foreignKey: "driver_id",
  as: "driverAssignments",
});

module.exports = DriverAssign;
