const { z } = require("zod");

const dashboardQuerySchema = z.object({
  range: z
    .enum(["last_6_months", "last_30_days", "this_year"])
    .optional()
    .default("last_6_months"),
});

module.exports = { dashboardQuerySchema };
