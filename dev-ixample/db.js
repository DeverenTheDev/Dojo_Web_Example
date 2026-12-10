const { Pool } = require('pg');

const CLASSES = [
  'Muay Thai',
  'BJJ Gracie Jiu-Jitsu',
  'CSW Combat Submission Wrestling',
  'Silat',
  'Kali',
  'Wing Chun',
  'JKD Jeet Kune Do'
];

const NAMES = [
  'Adams, Olivia', 'Baker, Liam', 'Carter, Emma', 'Davis, Noah', 'Evans, Ava',
  'Foster, Mason', 'Garcia, Sophia', 'Harris, Lucas', 'Ingram, Mia', 'Jackson, Ethan',
  'Kim, Amelia', 'Lopez, Logan', 'Martinez, Harper', 'Nguyen, Elijah', 'Ortiz, Ella',
  'Patel, James', 'Quinn, Grace', 'Reyes, Henry', 'Smith, Chloe', 'Taylor, Jack',
  'Underwood, Zoe', 'Vargas, Owen', 'Walker, Lily', 'Xiong, Caleb', 'Young, Nora',
  'Zimmerman, Isaac', 'Allen, Hannah', 'Brooks, Wyatt', 'Cole, Layla', 'Dunn, Leo',
  'Ellis, Aria', 'Fisher, Eli', 'Grant, Stella', 'Hughes, Dylan', 'Irwin, Ruby',
  'Jensen, Aaron', 'Knight, Violet', 'Lane, Gavin', 'Moore, Hazel', 'Nash, Felix'
];

// [student name, class, time, days ago]
const FAKE_HISTORY = [
  ['Adams, Olivia', 'Muay Thai', '6:30pm', 2],
  ['Adams, Olivia', 'BJJ Gracie Jiu-Jitsu', '12:00pm', 5],
  ['Adams, Olivia', 'Muay Thai', '6:30pm', 9],
  ['Adams, Olivia', 'Kali', '11:00am', 12],
  ['Adams, Olivia', 'BJJ Gracie Jiu-Jitsu', '7:30pm', 16],
  ['Adams, Olivia', 'Muay Thai', '6:30pm', 23],

  ['Allen, Hannah', 'Wing Chun', '10:00am', 3],
  ['Allen, Hannah', 'Kali', '11:00am', 6],
  ['Allen, Hannah', 'Wing Chun', '9:00am', 10],
  ['Allen, Hannah', 'JKD Jeet Kune Do', '10:00am', 17],
  ['Allen, Hannah', 'Kali', '8:00pm', 20],

  ['Baker, Liam', 'CSW Combat Submission Wrestling', '6:30pm', 4],
  ['Baker, Liam', 'BJJ Gracie Jiu-Jitsu', '7:30pm', 8],
  ['Baker, Liam', 'CSW Combat Submission Wrestling', '6:00am', 11],
  ['Baker, Liam', 'Muay Thai', '5:30pm', 15],
  ['Baker, Liam', 'CSW Combat Submission Wrestling', '11:00am', 22],
  ['Baker, Liam', 'BJJ Gracie Jiu-Jitsu', '6:30pm', 29],

  ['Brooks, Wyatt', 'Silat', '8:00pm', 1],
  ['Brooks, Wyatt', 'Silat', '6:30pm', 6],
  ['Brooks, Wyatt', 'Kali', '8:00pm', 8],
  ['Brooks, Wyatt', 'Silat', '6:30pm', 13],
  ['Brooks, Wyatt', 'Muay Thai', '11:00am', 19],

  ['Carter, Emma', 'BJJ Gracie Jiu-Jitsu', '5:30pm', 2],
  ['Carter, Emma', 'BJJ Gracie Jiu-Jitsu', '12:00pm', 7],
  ['Carter, Emma', 'Muay Thai', '2:00pm', 10],
  ['Carter, Emma', 'BJJ Gracie Jiu-Jitsu', '5:30pm', 14],
  ['Carter, Emma', 'Muay Thai', '11:00am', 21],
  ['Carter, Emma', 'BJJ Gracie Jiu-Jitsu', '12:00pm', 28]
];

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  : null;

// Neon drops idle connections when it suspends; without this handler that would crash Node.
if (pool) {
  pool.on('error', (err) => console.error('Idle database client error:', err.message));
}

function requirePool() {
  if (!pool) throw new Error('DATABASE_URL is not set');
  return pool;
}

async function init() {
  const p = requirePool();

  await p.query(`
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL UNIQUE
    )
  `);

  await p.query(`
    CREATE TABLE IF NOT EXISTS checkins (
      id SERIAL PRIMARY KEY,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      class_name TEXT NOT NULL,
      class_time TEXT NOT NULL,
      checked_in_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  await p.query(`
    CREATE INDEX IF NOT EXISTS idx_checkins_student
    ON checkins (student_id, checked_in_at DESC)
  `);

  await p.query(
    'INSERT INTO students (full_name) SELECT unnest($1::text[]) ON CONFLICT (full_name) DO NOTHING',
    [NAMES]
  );

  const { rows } = await p.query('SELECT COUNT(*)::int AS n FROM checkins');
  if (rows[0].n === 0) {
    for (const [name, cls, time, daysAgo] of FAKE_HISTORY) {
      await p.query(
        `INSERT INTO checkins (student_id, class_name, class_time, checked_in_at)
         SELECT id, $2, $3, now() - make_interval(days => $4::int)
         FROM students WHERE full_name = $1`,
        [name, cls, time, daysAgo]
      );
    }
    console.log('Seeded fake check-in history.');
  }
}

async function listStudents() {
  const { rows } = await requirePool().query(
    'SELECT id, full_name AS name FROM students ORDER BY full_name'
  );
  return rows;
}

async function listCheckins(studentId, limit = 10) {
  const { rows } = await requirePool().query(
    `SELECT id, class_name AS "className", class_time AS "classTime", checked_in_at AS "checkedInAt"
     FROM checkins
     WHERE student_id = $1
     ORDER BY checked_in_at DESC
     LIMIT $2`,
    [studentId, limit]
  );
  return rows;
}

async function addCheckin(studentId, className, classTime) {
  const { rows } = await requirePool().query(
    `INSERT INTO checkins (student_id, class_name, class_time)
     VALUES ($1, $2, $3)
     RETURNING id, class_name AS "className", class_time AS "classTime", checked_in_at AS "checkedInAt"`,
    [studentId, className, classTime]
  );
  return rows[0];
}

module.exports = { CLASSES, init, listStudents, listCheckins, addCheckin };