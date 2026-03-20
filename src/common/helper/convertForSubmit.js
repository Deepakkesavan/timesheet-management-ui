export function convertForSubmit(data) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const timelog = {};
  const WFH = {};
  const projectMap = {};

  days.forEach((d) => {
    timelog[d] = 0;
    WFH[d] = 0;
  });

  data.timesheetEntries.forEach((entry) => {
    const day = new Date(entry.date).toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    });

    WFH[day] = entry.wfhHours ?? 0;

    (entry.timesheetEntryProjects || []).forEach((p) => {
      const key = `${p.projectCode}-${p.jobId}`;

      if (!projectMap[key]) {
        projectMap[key] = {
          projectCode: p.projectCode,
          jobId: p.jobId,
          Mon: 0,
          Tue: 0,
          Wed: 0,
          Thu: 0,
          Fri: 0,
          Sat: 0,
          Sun: 0,
        };
      }

      projectMap[key][day] += p.hours ?? 0;
    });
  });

  return {
    periodStartDate: data.periodStartDate,
    periodEndDate: data.periodEndDate,
    timelog,
    WFH,
    projectDetails: Object.values(projectMap),
  };
}
