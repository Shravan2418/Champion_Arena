const pool = require("../../../config/database");

const EXAM_STATUS_SQL = `
  CASE
    WHEN e.status = 'draft' THEN 'draft'
    WHEN e.status = 'archived'
      OR (e.ends_at IS NOT NULL AND e.ends_at <= NOW()) THEN 'completed'
    WHEN e.status = 'scheduled'
      OR (e.starts_at IS NOT NULL AND e.starts_at > NOW()) THEN 'upcoming'
    ELSE 'ongoing'
  END
`;

async function getMetrics() {
  const result = await pool.query(
    `SELECT
       (SELECT COUNT(*)::int
        FROM users
        WHERE role = 'student') AS total_students,
       (SELECT COUNT(*)::int
        FROM users
        WHERE role = 'student' AND is_active = TRUE) AS active_students,
       (SELECT COUNT(*)::int
        FROM exams
        WHERE exam_mode = 'formal') AS total_exams,
       (SELECT COUNT(*)::int
        FROM exams
        WHERE exam_mode = 'practice') AS total_quizzes,
       (SELECT COUNT(*)::int
        FROM questions
        WHERE source_type = 'bank' AND is_active = TRUE) AS questions_in_bank`
  );

  return result.rows[0];
}

async function getExamStatus() {
  const result = await pool.query(
    `SELECT status_bucket, COUNT(*)::int AS count
     FROM (
       SELECT ${EXAM_STATUS_SQL} AS status_bucket
       FROM exams e
       WHERE e.exam_mode = 'formal'
     ) AS classified
     GROUP BY status_bucket`
  );

  const counts = {
    completed: 0,
    ongoing: 0,
    upcoming: 0,
    draft: 0,
  };

  for (const row of result.rows) {
    if (Object.prototype.hasOwnProperty.call(counts, row.status_bucket)) {
      counts[row.status_bucket] = Number(row.count);
    }
  }

  counts.total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return counts;
}

async function getRecentExams() {
  const result = await pool.query(
    `SELECT
       e.id,
       e.title,
       e.exam_mode,
       e.status,
       e.starts_at,
       e.ends_at,
       e.created_at,
       ${EXAM_STATUS_SQL} AS display_status
     FROM exams e
     ORDER BY e.created_at DESC, e.id DESC
     LIMIT 4`
  );

  return result.rows;
}

async function getTopStudents() {
  const result = await pool.query(
    `WITH ranked_students AS (
       SELECT
         u.id,
         u.full_name,
         COALESCE(sg.total_xp, 0)::bigint AS total_xp,
         COALESCE(sg.level, 1)::int AS level,
         ROUND(AVG(er.percentage), 1) AS average_percentage,
         COUNT(er.id)::int AS completed_results,
         ROW_NUMBER() OVER (
           ORDER BY
             COALESCE(sg.total_xp, 0) DESC,
             COALESCE(AVG(er.percentage), 0) DESC,
             u.full_name ASC,
             u.id ASC
         ) AS rank
       FROM users u
       LEFT JOIN student_gamification sg ON sg.student_id = u.id
       LEFT JOIN exam_results er ON er.student_id = u.id
       WHERE u.role = 'student' AND u.is_active = TRUE
       GROUP BY u.id, sg.total_xp, sg.level
     )
     SELECT id, full_name, total_xp, level, average_percentage,
            completed_results, rank
     FROM ranked_students
     WHERE rank <= 5
     ORDER BY rank ASC`
  );

  return result.rows;
}

async function getPlatformGrowth(range) {
  let periodsSql;
  let labelFormat;
  let periodEndSql;

  if (range === "last_30_days") {
    periodsSql = `
      SELECT series.bucket::date AS bucket
      FROM generate_series(
        CURRENT_DATE - INTERVAL '25 days',
        CURRENT_DATE,
        INTERVAL '5 days'
      ) AS series(bucket)
    `;
    labelFormat = "DD Mon";
    periodEndSql = "(p.bucket + INTERVAL '1 day')::date";
  } else if (range === "this_year") {
    periodsSql = `
      SELECT series.bucket::date AS bucket
      FROM generate_series(
        date_trunc('year', CURRENT_DATE),
        date_trunc('month', CURRENT_DATE),
        INTERVAL '1 month'
      ) AS series(bucket)
    `;
    labelFormat = "Mon";
    periodEndSql = "(p.bucket + INTERVAL '1 month')::date";
  } else {
    periodsSql = `
      SELECT series.bucket::date AS bucket
      FROM generate_series(
        date_trunc('month', CURRENT_DATE) - INTERVAL '5 months',
        date_trunc('month', CURRENT_DATE),
        INTERVAL '1 month'
      ) AS series(bucket)
    `;
    labelFormat = "Mon";
    periodEndSql = "(p.bucket + INTERVAL '1 month')::date";
  }

  const result = await pool.query(
    `WITH periods AS (${periodsSql})
     SELECT
       to_char(p.bucket, '${labelFormat}') AS label,
       (SELECT COUNT(*)::int
        FROM users u
        WHERE u.role = 'student'
          AND u.created_at::date < ${periodEndSql}) AS students,
       (SELECT COUNT(*)::int
        FROM exams e
        WHERE e.exam_mode = 'formal'
          AND e.created_at::date < ${periodEndSql}) AS exams
     FROM periods p
     ORDER BY p.bucket ASC`
  );

  return result.rows.map((row) => ({
    label: row.label,
    students: Number(row.students),
    exams: Number(row.exams),
  }));
}

async function getDashboardData(range) {
  const [metrics, examStatus, recentExams, topStudents, platformGrowth] =
    await Promise.all([
      getMetrics(),
      getExamStatus(),
      getRecentExams(),
      getTopStudents(),
      getPlatformGrowth(range),
    ]);

  return {
    range,
    generatedAt: new Date().toISOString(),
    metrics: Object.fromEntries(
      Object.entries(metrics).map(([key, value]) => [key, Number(value)])
    ),
    examStatus,
    platformGrowth,
    recentExams,
    topStudents,
  };
}

module.exports = { getDashboardData };
