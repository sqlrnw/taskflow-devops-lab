import { query } from "../db.js";


export async function runDailyDigestJob() {
  const open = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM tasks WHERE status <> 'done'`
  );
  const overdue = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM tasks
     WHERE status <> 'done' AND due_date IS NOT NULL AND due_date < CURRENT_DATE`
  );

  const openCount = Number(open.rows[0]?.count ?? "0");
  const overdueCount = Number(overdue.rows[0]?.count ?? "0");

  await query(
    `
    INSERT INTO daily_reports (report_date, open_tasks_count, overdue_tasks_count)
    VALUES (CURRENT_DATE, $1, $2)
    ON CONFLICT (report_date)
    DO UPDATE SET open_tasks_count=$1, overdue_tasks_count=$2
    `,
    [openCount, overdueCount]
  );

  console.log(`[worker] daily digest: open=${openCount} overdue=${overdueCount}`);
}

