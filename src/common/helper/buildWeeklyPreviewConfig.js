export function buildWeeklyPreviewConfig(range) {
  if (!range?.start) return null;

  return {
    url: APIRoutes.WeeklyPreviewTimesheet,
    method: "POST",
    parameter: {
      date: range.start.toISOString().split("T")[0],
      timesheetType: Constants.Week,
    },
  };
}
