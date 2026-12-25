const service = require("./dashboard.service");
const { dashboardQuerySchema } = require("./dashboard.validator");

async function getDashboard(req, res) {
  const parsed = dashboardQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    const error = new Error("Invalid dashboard date range.");
    error.statusCode = 400;
    error.details = parsed.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw error;
  }

  const data = await service.getDashboardData(parsed.data.range);

  res.status(200).json({
    success: true,
    data,
  });
}

module.exports = { getDashboard };
