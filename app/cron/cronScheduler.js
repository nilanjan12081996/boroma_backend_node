
const cron = require("node-cron");

const {
  checkDocumentExpiriesAndNotify
} = require("../jobs/documentExpiryChecker.job");
const {
  deactivateExpiredReplaceDrivers
} = require("../utils/fleetAvailability");

// Runs at 12:00 AM and 12:00 PM every day (IST)
const registerCronJobs = () => {
  const expression = "0 */12 * * *";

  if (!cron.validate(expression)) {
    throw new Error(`Invalid cron expression: ${expression}`);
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

  console.log(
    "[CronScheduler] Document Expiry Alert job registered successfully."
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
