-- Optional sample data. The admin user itself is created via
-- `npm run seed` (backend/src/utils/seed.ts) so the password is
-- properly bcrypt-hashed. This file only adds example tasks.
--
-- Run schema.sql and `npm run seed` first, then this file if you'd
-- like some sample tasks to explore the UI with.

INSERT INTO tasks (user_id, title, description, priority, status, due_date)
SELECT id, 'Set up project repository', 'Initialize Git repo and folder structure', 'High', 'Completed', CURRENT_DATE - INTERVAL '5 days'
FROM users WHERE email = 'admin@test.com';

INSERT INTO tasks (user_id, title, description, priority, status, due_date)
SELECT id, 'Design database schema', 'Create users and tasks tables', 'High', 'Completed', CURRENT_DATE - INTERVAL '3 days'
FROM users WHERE email = 'admin@test.com';

INSERT INTO tasks (user_id, title, description, priority, status, due_date)
SELECT id, 'Build authentication API', 'Implement JWT login/logout', 'Medium', 'In Progress', CURRENT_DATE + INTERVAL '2 days'
FROM users WHERE email = 'admin@test.com';

INSERT INTO tasks (user_id, title, description, priority, status, due_date)
SELECT id, 'Implement task filtering', NULL, 'Medium', 'Pending', CURRENT_DATE + INTERVAL '5 days'
FROM users WHERE email = 'admin@test.com';

INSERT INTO tasks (user_id, title, description, priority, status, due_date)
SELECT id, 'Write README documentation', 'Cover setup, env vars, API docs', 'Low', 'Pending', CURRENT_DATE - INTERVAL '1 day'
FROM users WHERE email = 'admin@test.com';
