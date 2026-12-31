const express = require('express')

const router = express.Router()

const CategoryRoutes = require('./category/category.routes')
const AdminRoutes = require('./admin/admin.routes')
const VehicleInfoRoutes = require('./vehicle_info/vehicle_info.routes')
const VehicleImageRoutes = require('./vehicle_image/vehicle_image.routes')
const CategoryVehicleMapRoutes = require('./category_vehical_map/category_vehical_map.routes')
const CompanyRoutes = require('./company/company.routes')
const CompanyCarMapRoutes = require('./company_car_maps/company_car_maps.routes')
const VehiclePermitRoutes = require('./vehicle_permit/vehicle_permit.routes')
const VehiclePollutionRoutes = require('./vehicle_pollution/vehicle_pollution.routes')
const VehicleTaxRoutes = require('./vehicle_tax/vehicle_tax.routes')
const VehicleFitnessRoutes = require('./vehicle_fitness/vehicle_fitness.routes')
const VehicleRCRoutes = require('./vehicle_rc/vehicle_rc.routes')
const VehicleInsuranceRoutes = require('./vehicle_insurance/vehicle_insurance.routes')
const DriverRoutes = require('./driver/driver.routes')
const DriverDetailsRoutes = require('./driver_details/driver_details.routes')
const CompanyOperatorRoutes = require('./company_operator/company_operator.routes')
const CompanyOperatorAdminMapRoutes = require('./company_operator_admin_map/company_operator_admin_map.routes')
const BookingRoutes = require('./booking/booking.routes')
const BookingAssignTransportRoutes = require('./booking_assign_transport/booking_assign_transport.routes')
const BookingPassangerListRoutes = require('./booking_passanger_list/booking_passanger_list.routes')
const DriverAssignRoutes = require('./driver_assign/driver_assign.routes')
const CompanyReserveCarsRoutes = require('./company_reserve_cars/company_reserve_cars.routes')
const ReplaceCarRoutes = require('./replace_car/replace_car.routes')
const ReplaceDriverRoutes = require('./replace_driver/replace_driver.routes')
const CompanyBookingRatesRoutes = require('./company_booking_rates/company_booking_rates.routes')
const CompanyBookingMonthRatesRoutes = require('./company_booking_month_rates/company_booking_month_rates.routes')

router.use('/category', CategoryRoutes)

router.use('/admin', AdminRoutes)
router.use('/api/admin', AdminRoutes)

router.use('/vehicle-info', VehicleInfoRoutes)

router.use('/vehicle-image', VehicleImageRoutes)

router.use('/category-vehicle-map', CategoryVehicleMapRoutes)
router.use('/category-vehical-map', CategoryVehicleMapRoutes)

router.use('/company', CompanyRoutes)
router.use('/company-car-map', CompanyCarMapRoutes)

router.use('/vehicle-permit', VehiclePermitRoutes)

router.use('/vehicle-pollution', VehiclePollutionRoutes)
router.use('/vehicle-polution', VehiclePollutionRoutes)
router.use('/vehical-polution', VehiclePollutionRoutes)

router.use('/vehicle-tax', VehicleTaxRoutes)
router.use('/vehical-tax', VehicleTaxRoutes)

router.use('/vehicle-fitness', VehicleFitnessRoutes)
router.use('/vehical-fitness', VehicleFitnessRoutes)

router.use('/vehicle-rc', VehicleRCRoutes)
router.use('/vehical-rc', VehicleRCRoutes)

router.use('/vehicle-insurance', VehicleInsuranceRoutes)
router.use('/vehical-insurance', VehicleInsuranceRoutes)

router.use('/driver', DriverRoutes)
router.use('/drivers', DriverRoutes)

router.use('/driver-details', DriverDetailsRoutes)
router.use('/driver-detail', DriverDetailsRoutes)


router.use('/company-operator', CompanyOperatorRoutes)
router.use('/company-operator-admin-map', CompanyOperatorAdminMapRoutes)
router.use('/company-operator-map', CompanyOperatorAdminMapRoutes)

router.use('/booking', BookingRoutes)
router.use('/bookings', BookingRoutes)

router.use('/booking-assign-transport', BookingAssignTransportRoutes)
router.use('/booking-assign', BookingAssignTransportRoutes)

router.use('/booking-passanger-list', BookingPassangerListRoutes)
router.use('/booking-passenger-list', BookingPassangerListRoutes)
router.use('/booking-passengers', BookingPassangerListRoutes)

router.use('/driver-assign', DriverAssignRoutes)

router.use('/company-reserve-cars', CompanyReserveCarsRoutes)
router.use('/company-reserve-car', CompanyReserveCarsRoutes)

router.use('/replace-car', ReplaceCarRoutes)
router.use('/replace-cars', ReplaceCarRoutes)

router.use('/replace-driver', ReplaceDriverRoutes)
router.use('/replace-drivers', ReplaceDriverRoutes)

router.use('/company-booking-rates', CompanyBookingRatesRoutes)

router.use('/company-booking-month-rates', CompanyBookingMonthRatesRoutes)

module.exports = router
