const repository = require("./dashboard.repository");

const ALLOWED_RANGES = new Set([
  "last_6_months",
  "last_30_days",
  "this_year",
]);

async function getDashboardData(range = "last_6_months") {
  if (!ALLOWED_RANGES.has(range)) {
    const error = new Error("Unsupported dashboard date range.");
    error.statusCode = 400;
    throw error;
  }

  return repository.getDashboardData(range);
}

module.exports = { getDashboardData };
