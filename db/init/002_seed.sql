INSERT INTO daily_reports (report_date, open_tasks_count, overdue_tasks_count)
VALUES (CURRENT_DATE, 0, 0)
ON CONFLICT (report_date) DO NOTHING;
