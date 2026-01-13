import { query } from "../db.js";


export async function runOverdueTasksJob() {
  const r = await query<{
    task_id: string;
    title: string;
    owner_id: string;
  }>(
    `
    SELECT t.id AS task_id, t.title, p.owner_id
    FROM tasks t
    JOIN projects p ON p.id = t.project_id
    WHERE t.due_date IS NOT NULL
      AND t.due_date < CURRENT_DATE
      AND t.status <> 'done'
    `
  );

  
  for (const row of r.rows) {
    const message = `Task overdue: ${row.title}`;
    const exists = await query(
      `
      SELECT 1 FROM notifications
      WHERE user_id=$1 AND message=$2 AND created_at::date = CURRENT_DATE
      `,
      [row.owner_id, message]
    );

    if (exists.rowCount === 0) {
      await query(`INSERT INTO notifications (user_id, message) VALUES ($1,$2)`, [
        row.owner_id,
        message
      ]);
    }
  }

  console.log(`[worker] overdue job: processed=${r.rowCount}`);
}

