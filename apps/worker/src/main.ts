import cron from "node-cron";
import { runOverdueTasksJob } from "./jobs/overdueTasks.js";
import { runDailyDigestJob } from "./jobs/dailyDigest.js";

console.log("[worker] started");


cron.schedule("*/5 * * * *", () => {
  runOverdueTasksJob().catch((e) => console.error("[worker] overdue error", e));
});


cron.schedule("0 9 * * *", () => {
  runDailyDigestJob().catch((e) => console.error("[worker] digest error", e));
});

