export function convertToTimesheetFormat(data) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const periodStart = new Date(data.periodStartDate);

  const entries = days.map((day, i) => {
    const date = new Date(periodStart);
    date.setDate(date.getDate() + i);

    return {
      date: date.toISOString(),

      wfhHours: data.wfh?.[day] ?? 0,
      loginTime: data.loginTime?.[day] ?? "00:00:00",
      logoutTime: data.logoutTime?.[day] ?? "00:00:00",
      odcLoginTime: data.odcLoginTime?.[day] ?? "00:00:00",
      odcLogoutTime: data.odcLogoutTime?.[day] ?? "00:00:00",
      onLeave: data.onLeave?.[day] ?? false,
      isHoliday: data.isHoliday?.[day] ?? false,

      timesheetEntryProjects: (data.projectDetails || []).map((p) => ({
        rowId: `${p.projectCode}-${p.jobId}`,
        projectCode: p.projectCode,
        jobId: p.jobId,
        hours: p[day] ?? 0,
      })),
    };
  });

  return {
    type: "week",
    status: data.status || "Created",

    periodStartDate: `${data.periodStartDate}`,
    periodEndDate: `${data.periodEndDate}`,

    employeeId: data.employeeId || "",
    employeeFirstName: data.employeeFirstName || "",
    employeeLastName: data.employeeLastName || "",

    totalHours: data.totalHours,

    comments: data.comments || "",

    timesheetEntries: entries,
  };
}
