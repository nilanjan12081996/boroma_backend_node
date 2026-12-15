
const cron = require("node-cron");

const {
  checkDocumentExpiriesAndNotify
} = require("../jobs/documentExpiryChecker.job");
const {
  deactivateExpiredReplaceDrivers
} = require("../utils/fleetAvailability");
const { expireEndedCompanyReserves
} = require("../jobs/companyReserveExpiry.job");

// Runs at 12:00 AM and 12:00 PM every day (IST)
const registerCronJobs = () => {
  const expression = "0 */12 * * *";
  const reserveExpiryExpression = "0 0 * * *";

  if (!cron.validate(expression)) {
    throw new Error(`Invalid cron expression: ${expression}`);
  }
  if (!cron.validate(reserveExpiryExpression)) {
    throw new Error(`Invalid cron expression: ${reserveExpiryExpression}`);
  }

  cron.schedule(
    expression,
    async () => {
      try {
        console.log("[CronScheduler] Document expiry job started");

        await checkDocumentExpiriesAndNotify();

        console.log("[CronScheduler] Document expiry job completed");
      } catch (err) {
        console.error(
          "[CronScheduler] Document expiry job error:",
          err.message
        );
      }
    },
    {
      timezone: "Asia/Kolkata"
    }
  );

  // Runs at 12:00 AM IST every day to remove expired company_reserve_cars bookings
  cron.schedule(
    reserveExpiryExpression,
    async () => {
      try {
        console.log("[CronScheduler] Company reserve expiry job started");

        await expireEndedCompanyReserves();

        console.log("[CronScheduler] Company reserve expiry job completed");
      } catch (err) {
        console.error(
          "[CronScheduler] Company reserve expiry job error:",
          err.message
        );
      }
    },
    {
      timezone: "Asia/Kolkata"
    }
  );

  // Clean up any already-expired fixed bookings right on server startup
  expireEndedCompanyReserves().catch((err) => {
    console.error(
      "[CronScheduler] Startup company reserve expiry check error:",
      err.message
    );
  });

  console.log(
    "[CronScheduler] Document Expiry Alert & Company Reserve Expiry jobs registered successfully."
  );

  // Runs daily at 12:00 AM (IST) to automatically deactivate expired driver replacements
  const replaceDriverExpiryExpression = "0 0 * * *";
  cron.schedule(
    replaceDriverExpiryExpression,
    async () => {
      try {
        const deactivatedCount = await deactivateExpiredReplaceDrivers();
        console.log(
          `[CronScheduler] Expired replace_driver check completed. Deactivated: ${deactivatedCount}`
        );
      } catch (err) {
        console.error(
          "[CronScheduler] Expired replace_driver job error:",
          err.message
        );
      }
    },
    {
      timezone: "Asia/Kolkata"
    }
  );

  console.log(
    "[CronScheduler] Replace Driver Expiry job registered successfully."
  );
};

module.exports = { registerCronJobs };
