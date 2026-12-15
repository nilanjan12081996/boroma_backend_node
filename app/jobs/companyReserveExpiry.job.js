const {
  getTodayDateOnly,
  deactivateExpiredCompanyReserves,
} = require("../utils/fleetAvailability");

/**
 * Deactivates active fixed bookings (company_reserve_cars) whose end_date has passed.
 */
const expireEndedCompanyReserves = async () => {
  const today = getTodayDateOnly();
  const { expiredCount, expiredIds } = await deactivateExpiredCompanyReserves();

  if (expiredCount > 0) {
    console.log(
      `[CronJob] Deactivated ${expiredCount} expired company_reserve_cars booking(s) (end_date < ${today}): [${expiredIds.join(", ")}]`
    );
  } else {
    console.log(
      `[CronJob] No expired company_reserve_cars bookings found (date: ${today}).`
    );
  }

  return { expiredCount, expiredIds };
};

module.exports = { expireEndedCompanyReserves };
