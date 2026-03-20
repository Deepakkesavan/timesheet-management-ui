import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Trash2 } from "lucide-react";
import Snackbar from "./Snackbar";
import Grid from "./Grid";
import { Constants } from "../constants/constants";

function TimelogTable({
  timesheetData = {},
  projectData = [],
  TimelogTitle,
  onSubmit,
}) {
  const [timesheetEntries, setTimesheetEntries] = useState([]);
  const [projectRows, setProjectRows] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success",
  });

  const isPending = timesheetData.status === Constants.Pending;
  const isApproved = timesheetData.status === Constants.Approved;

  const readOnly = isPending || isApproved;

  // Memoize standardized data
  const standardizedData = useMemo(() => {
    if (!timesheetData || !projectData) return { projects: [] };

    const projects = projectData.map((p) => ({
      ...p,
      projectCode: p.projectCode || p.projectCd,
    }));
    return { ...timesheetData, projects };
  }, [timesheetData, projectData]);

  // Memoize date utilities
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  // Initialize project rows and entries
  useEffect(() => {
    const initialProjectRows = [];
    const projectMap = new Map();

    (standardizedData.timesheetEntries || []).forEach((entry) => {
      entry.timesheetEntryProjects?.forEach((project) => {
        const key = `${project.projectCode}-${project.jobId}`;

        if (project.projectCode && project.jobId && !projectMap.has(key)) {
          const newId = crypto.randomUUID();
          projectMap.set(key, newId);

          const projectOption = standardizedData.projects.find(
            (p) => p.projectCode === project.projectCode
          );

          const jobObj = projectOption?.jobs?.find(
            (j) => j.id === project.jobId
          );

          initialProjectRows.push({
            rowId: newId,
            projectCode: project.projectCode,
            projectName: projectOption?.projectName || "",
            jobId: project.jobId,
            jobName: jobObj?.name || "", // ✅ resolved early
          });
        }
      });
    });

    setProjectRows(initialProjectRows);

    // 🔑 IMPORTANT: rebuild from standardizedData, NOT prev state
    const newTimesheetEntries = (standardizedData.timesheetEntries || []).map(
      (entry) => ({
        ...entry,
        timesheetEntryProjects: (entry.timesheetEntryProjects || [])
          .map((p) => ({
            rowId: projectMap.get(`${p.projectCode}-${p.jobId}`),
            hours: p.hours, // ✅ backend value preserved
          }))
          .filter((p) => p.rowId),
      })
    );

    setTimesheetEntries(newTimesheetEntries);
  }, [standardizedData.timesheetEntries, standardizedData.projects]);

  // Memoize days array// Memoize days array WITH onLeavheaderClass: `border-r border-[var(--border-subtle)] ${e flag
  const days = useMemo(() => {
    const { periodStartDate, periodEndDate, onLeave, isHoliday } =
      standardizedData;
    if (!periodStartDate || !periodEndDate) return [];

    const tempDays = [];
    const current = new Date(periodStartDate);
    const end = new Date(periodEndDate);

    while (current <= end) {
      const weekdayShort = current.toLocaleDateString("en-US", {
        weekday: "short",
      });

      tempDays.push({
        day: weekdayShort,
        date: current.getDate(),
        month: current.toLocaleDateString("en-US", { month: "short" }),
        fullDate: new Date(current),
        onLeave: !!(onLeave && onLeave[weekdayShort]),
        isHoliday: !!(isHoliday && isHoliday[weekdayShort]),
      });

      current.setDate(current.getDate() + 1);
    }
    return tempDays;
  }, [
    standardizedData.periodStartDate,
    standardizedData.periodEndDate,
    standardizedData.onLeave,
    standardizedData.isHoliday,
  ]);

  // Memoized utility functions
  const to24HourFormat = useCallback((timeStr) => {
    if (!timeStr) return "00:00";
    const date = new Date(`1970-01-01 ${timeStr}`);
    if (isNaN(date)) return timeStr;
    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }, []);

  const showSnackbar = useCallback((message, type = "success") => {
    setSnackbar({ open: true, message, type });
  }, []);

  const isWeekend = useCallback((date) => {
    return [0, 6].includes(new Date(date).getDay());
  }, []);

  const getEntryForDate = useCallback(
    (date) => {
      return timesheetEntries.find(
        (e) => new Date(e.date).toDateString() === new Date(date).toDateString()
      );
    },
    [timesheetEntries]
  );

  const calculateCumulativeHours = useCallback(
    (date) => {
      const entry = getEntryForDate(date);
      if (!entry) return 0;

      // 🔥 FIX: detect midnight properly
      if (
        !entry.loginTime ||
        !entry.logoutTime ||
        entry.loginTime.startsWith("00:00") ||
        entry.logoutTime.startsWith("00:00")
      ) {
        return entry.wfhHours || 0;
      }

      const login = new Date(
        `${new Date(entry.date).toDateString()} ${entry.loginTime}`
      );
      const logout = new Date(
        `${new Date(entry.date).toDateString()} ${entry.logoutTime}`
      );

      const diffHours = logout > login ? (logout - login) / 3600000 : 0;

      return diffHours + (entry.wfhHours || 0); // 🔥 add WFH hours
    },
    [getEntryForDate]
  );

  const calculateProjectHours = useCallback(
    (date) => {
      const entry = getEntryForDate(date);
      if (!entry) return 0;

      return (entry.timesheetEntryProjects || []).reduce(
        (sum, p) => sum + (p.hours || 0),
        0
      );
    },
    [getEntryForDate]
  );

  // Memoize hour totals
  const hourTotals = useMemo(() => {
    let billable = 0,
      nonBillable = 0;

    timesheetEntries.forEach((entry) => {
      (entry.timesheetEntryProjects || []).forEach((p) => {
        const projectRow = projectRows.find((pr) => pr.rowId === p.rowId);
        if (projectRow) {
          const projectInfo = standardizedData.projects.find(
            (proj) => proj.projectCode === projectRow.projectCode
          );
          if (projectInfo?.billable) billable += p.hours || 0;
          else nonBillable += p.hours || 0;
        }
      });
    });

    const totalHours = days.reduce((sum, day) => {
      const date = day.fullDate;
      date.setHours(0, 0, 0, 0);
      if (date <= today) {
        return sum + calculateCumulativeHours(date);
      }
      return sum;
    }, 0);

    return { totalHours, billable, nonBillable };
  }, [
    timesheetEntries,
    days,
    projectRows,
    standardizedData.projects,
    today,
    calculateCumulativeHours,
  ]);

  // Memoized update functions
  const updateTimesheetEntry = useCallback((date, value, field) => {
    const formattedDate = new Date(date).toDateString();
    setTimesheetEntries((entries) =>
      entries.map((entry) =>
        new Date(entry.date).toDateString() === formattedDate
          ? { ...entry, [field]: parseFloat(value) || 0 }
          : entry
      )
    );
  }, []);

  const updateProjectHours = useCallback((date, rowId, value) => {
    const formattedDate = new Date(date).toDateString();
    const hours = parseFloat(value) || 0;

    setTimesheetEntries((prevEntries) => {
      const entryIndex = prevEntries.findIndex(
        (e) => new Date(e.date).toDateString() === formattedDate
      );
      if (entryIndex === -1) return prevEntries;

      const updatedEntries = [...prevEntries];
      const entryToUpdate = { ...updatedEntries[entryIndex] };
      entryToUpdate.timesheetEntryProjects = [
        ...(entryToUpdate.timesheetEntryProjects || []),
      ];

      const projectIndex = entryToUpdate.timesheetEntryProjects.findIndex(
        (p) => p.rowId === rowId
      );

      if (projectIndex !== -1) {
        entryToUpdate.timesheetEntryProjects[projectIndex] = {
          ...entryToUpdate.timesheetEntryProjects[projectIndex],
          hours,
        };
      } else {
        entryToUpdate.timesheetEntryProjects.push({ rowId, hours });
      }

      updatedEntries[entryIndex] = entryToUpdate;
      return updatedEntries;
    });
  }, []);

  // Project management functions
  const handleAddProject = useCallback(() => {
    setProjectRows((prev) => [
      ...prev,
      {
        rowId: crypto.randomUUID(),
        projectCode: "",
        projectName: "",
        jobName: "",
      },
    ]);
  }, []);

  const handleRemoveProject = useCallback(
    (index) => {
      const rowToRemove = projectRows[index];
      setProjectRows(projectRows.filter((_, i) => i !== index));
      setTimesheetEntries((entries) =>
        entries.map((entry) => ({
          ...entry,
          timesheetEntryProjects: (entry.timesheetEntryProjects || []).filter(
            (p) => p.rowId !== rowToRemove.rowId
          ),
        }))
      );
    },
    [projectRows]
  );

  const handleProjectChange = useCallback(
    (rowIndex, projectCode) => {
      const newRows = [...projectRows];
      const project = standardizedData.projects.find(
        (p) => p.projectCode === projectCode
      );
      newRows[rowIndex] = {
        ...newRows[rowIndex],
        projectCode,
        projectName: project?.projectName || "",
        jobName: "",
      };
      setProjectRows(newRows);
    },
    [projectRows, standardizedData.projects]
  );

  const handleJobChange = useCallback(
    (rowIndex, jobId) => {
      const newRows = [...projectRows];
      const project = standardizedData.projects.find(
        (p) => p.projectCode === newRows[rowIndex].projectCode
      );
      const jobObj = project?.jobs?.find((j) => j.id === jobId);
      newRows[rowIndex].jobId = jobId;
      newRows[rowIndex].jobName = jobObj?.name || "";
      setProjectRows(newRows);
    },
    [projectRows, standardizedData.projects]
  );

  const getJobOptions = useCallback(
    (projectCode) => {
      const project = standardizedData.projects.find(
        (p) => p.projectCode === projectCode
      );
      return (
        project?.jobs?.map((job) => ({ value: job.id, label: job.name })) || []
      );
    },
    [standardizedData.projects]
  );

  // Submit handler
  const handleSubmit = useCallback(() => {
    const filteredTimesheetEntries = (timesheetEntries || []).filter(
      (entry) => {
        const date = new Date(entry.date);
        date.setHours(0, 0, 0, 0);
        return date <= today && calculateCumulativeHours(date) !== 0;
      }
    );

    const finalTimesheetEntries = filteredTimesheetEntries.map((entry) => {
      const timesheetEntryProjects = (entry.timesheetEntryProjects || [])
        .map((p) => {
          const rowInfo = projectRows.find((pr) => pr.rowId === p.rowId);
          if (!rowInfo) return null;
          return {
            projectCode: rowInfo.projectCode,
            projectName: rowInfo.projectName,
            jobId: rowInfo.jobId,
            hours: p.hours,
            billable:
              standardizedData.projects.find(
                (proj) => proj.projectCode === rowInfo.projectCode
              )?.billable || false,
          };
        })
        .filter(Boolean);

      return {
        date: entry.date,
        wfhHours: entry.wfhHours || 0,
        onLeave: entry.onLeave,
        isHoliday: entry.isHoliday,
        timesheetEntryProjects,
      };
    });

    const finalData = {
      ...standardizedData,
      timesheetEntries: finalTimesheetEntries,
      ...hourTotals,
    };

    delete finalData.employeeFirstName;
    delete finalData.employeeLastName;
    delete finalData.comments;
    delete finalData.employeeId;
    delete finalData.projects;
    delete finalData.submittedBillableHours;
    delete finalData.submittedNonBillableHours;
    delete finalData.approvedBillableHours;
    delete finalData.approvedNonBillableHours;

    onSubmit(finalData, calculateCumulativeHours);
  }, [
    timesheetEntries,
    today,
    calculateCumulativeHours,
    projectRows,
    standardizedData,
    hourTotals,
    onSubmit,
  ]);

  // Memoize columns definition
  const columns = useMemo(
    () => [
      {
        headerName: "Project Name",
        field: "projectCode",
        minWidth: 200,
        sticky: true,
        stickyLeft: "0px",
        headerClass:
          "border-[var(--border-subtle)] border-[var(--border-subtle)]",
        cellClass: "border-r border-[var(--border-subtle)] bg-base-100",
        renderCell: (row) =>
          row.isMetaRow ? (
            <span className="font-semibold">{row.projectName}</span>
          ) : null,
        cellType: "select",
        placeholder: "Select Project",
        disabled: () => readOnly || projectData.length === 0,

        options: standardizedData.projects.map((p) => ({
          value: p.projectCode,
          label: p.projectName,
        })),
        onChange: (rowIndex, value) => handleProjectChange(rowIndex - 4, value),
        renderAccessory: (_, rowIndex) =>
          !readOnly && (
            <button
              onClick={() => handleRemoveProject(rowIndex - 4)}
              className="p-1.5 text-red-500 hover:bg-holiday rounded"
              title="Remove project"
            >
              <Trash2 size={16} />
            </button>
          ),
      },
      {
        headerName: "Job Name",
        field: "jobId",
        minWidth: 160,
        sticky: true,
        stickyLeft: "200px",
        headerClass: "border-r border-[var(--border-subtle)]",
        cellClass: (row) =>
          `border-r border-[var(--border-subtle)] ${
            row.isMetaRow ? "text-center" : ""
          }`,
        renderCell: (row) =>
          row.isMetaRow ? (
            <span className="text-base-content/50">-</span>
          ) : null,
        cellType: "select",
        disabled: (row) =>
          readOnly || projectData.length === 0 || !row.projectCode,

        placeholder: "Select Job",
        getOptions: (row) => getJobOptions(row.projectCode),
        getValue: (row) => row.jobId || "",
        onChange: (rowIndex, value) => handleJobChange(rowIndex - 4, value),
      },

      ...days.map((day) => ({
        headerName: (
          <div className="flex flex-col">
            <span className="text-xs text-base-content/60">
              {day.date} {day.month}
            </span>
            <span className="font-semibold">{day.day}</span>
          </div>
        ),
        field: day.fullDate.toDateString(),
        minWidth: 90,
        headerClass: `border-r border-[var(--border-subtle)] ${
          isWeekend(day.fullDate)
            ? "bg-weekend"
            : day.isHoliday
            ? "bg-holiday"
            : day.onLeave
            ? "bg-leave"
            : ""
        }`,

        headerStyle: { textAlign: "center" },

        cellClass: (row) => {
          const baseClass =
            "text-center border-r border-[var(--border-subtle)]";
          const entry = getEntryForDate(day.fullDate);

          if (isWeekend(day.fullDate)) return `${baseClass} bg-weekend`;
          if (day.isHoliday || entry?.isHoliday)
            return `${baseClass} bg-holiday`;

          if (day.onLeave || entry?.onLeave) return `${baseClass} bg-leave`;

          return `${baseClass} ${row.rowBgClass || ""}`;
        },

        cellType: "input",
        type: "number",
        min: "0",
        step: "0.5",

        getValue: (row) => {
          const entry = getEntryForDate(day.fullDate);
          const date = day.fullDate;
          date.setHours(0, 0, 0, 0);

          if (day.onLeave || entry?.onLeave) return 0;
          if (day.isHoliday || entry?.isHoliday) return 0;
          if (date > today) return 0;

          if (row.rowType === "wfh") return entry?.wfhHours || 0;
          if (!row.rowId) return 0;
          return (
            entry?.timesheetEntryProjects?.find((p) => p.rowId === row.rowId)
              ?.hours || 0
          );
        },

        onChange: (row, value) => {
          const date = day.fullDate;
          date.setHours(0, 0, 0, 0);
          const entry = getEntryForDate(date);
          if (date > today || day.onLeave || entry?.onLeave) return;
          if (date > today || day.isHoliday || entry?.isHoliday) return;
          if (row.rowType === "wfh") {
            updateTimesheetEntry(day.fullDate, value, "wfhHours");
          } else if (row.rowId) {
            updateProjectHours(day.fullDate, row.rowId, value);
          }
        },

        disabled: (row) => {
          if (readOnly) return true;
          const date = day.fullDate;
          date.setHours(0, 0, 0, 0);
          const entry = getEntryForDate(date);

          return (
            date > today ||
            day.onLeave ||
            entry?.onLeave ||
            (row.rowType === "project" && (!row.projectCode || !row.jobName))
          );
        },

        inputClassName: (row) =>
          `w-16 px-2 py-1 text-sm border border-[var(--border-subtle)] rounded text-center focus:outline-none disabled:bg-base-200 ${
            row.rowType === "wfh"
              ? "focus:ring-2 focus:ring-purple-500 bg-transparent"
              : "focus:ring-2 focus:ring-blue-500"
          }`,

        renderCell: (row) => {
          const entry = getEntryForDate(day.fullDate);
          const periodStart = new Date(standardizedData.periodStartDate);
          periodStart.setHours(0, 0, 0, 0);
          const date = day.fullDate;
          date.setHours(0, 0, 0, 0);
          const isFuture = date > today;

          // ✅ Display On Leave message
          // if (entry?.onLeave) {
          //   return (
          //   <span className="text-red-500 font-medium" title="On Leave">
          //       On Leave
          //   </span>
          //   );
          // }

          if (row.rowType === "login" || row.rowType === "logout") {
            if (date < periodStart || isFuture) {
              return "00:00";
            }
            const timeStr =
              row.rowType === "login" ? entry?.loginTime : entry?.logoutTime;
            return to24HourFormat(timeStr);
          }
          if (row.rowType === "cumulative") {
            return (
              <span className="font-bold">
                {isFuture
                  ? "0.00"
                  : calculateCumulativeHours(day.fullDate).toFixed(2)}
              </span>
            );
          }
          if (row.rowType === "project-hours") {
            return (
              <span className="font-bold">
                {calculateProjectHours(day.fullDate).toFixed(2)}
              </span>
            );
          }
          return null;
        },
      })),
    ],
    [
      days,
      standardizedData.projects,
      isWeekend,
      getEntryForDate,
      today,
      handleProjectChange,
      handleRemoveProject,
      getJobOptions,
      handleJobChange,
      updateTimesheetEntry,
      updateProjectHours,
      to24HourFormat,
      calculateCumulativeHours,
    ]
  );

  // Memoize grid data
  const gridData = useMemo(
    () => [
      {
        rowId: "meta-login",
        projectName: "Login Time",
        jobName: "-",
        rowType: "login",
        isMetaRow: true,
        rowClass: "border-b border-base-300",
        rowBgClass: "bg-base-200",
      },
      {
        rowId: "meta-logout",
        projectName: "Logout Time",
        jobName: "-",
        rowType: "logout",
        isMetaRow: true,
        rowClass: "border-b border-base-300",
        rowBgClass: "bg-base-200",
      },
      {
        rowId: "meta-wfh",
        projectName: "Working From Home",
        jobName: "-",
        rowType: "wfh",
        isMetaRow: true,
        rowClass: "border-b border-base-300",
        rowBgClass: "bg-purple-50",
      },
      {
        rowId: "meta-cumulative",
        projectName: "Cumulative Hours",
        jobName: "-",
        rowType: "cumulative",
        isMetaRow: true,
        rowClass: "border-b border-base-300",
        rowBgClass: "bg-green-100 font-semibold",
      },
      ...projectRows.map((row) => ({
        ...row,
        rowType: "project",
        rowClass: "border-b border-[var(--border-subtle)] hover:bg-base-200",
      })),
      {
        rowId: "meta-project",
        projectName: "Total Project Hours",
        jobName: "-",
        rowType: "project-hours",
        isMetaRow: true,
        rowClass: "border-b border-base-300",
        rowBgClass: "bg-green-100 font-semibold",
      },
    ],
    [projectRows]
  );

  const isRowExpandable = useCallback(
    (row) => {
      if (
        (row.rowType === "login" || row.rowType === "logout") &&
        standardizedData
      ) {
        return true;
      }
      return false;
    },
    [standardizedData]
  );

  // Memoized render expanded content
  const renderExpandedContent = useCallback(
    (row) => {
      const label =
        row.rowType === "login" ? "ODC Login Time" : "ODC Logout Time";

      const hasOdcData = (standardizedData?.timesheetEntries || []).some(
        (entry) =>
          row.rowType === "login" ? entry.odcLoginTime : entry.odcLogoutTime
      );

      if (!hasOdcData) return null;

      return (
        <tr className="bg-blue-50" key={`${row.rowId}-expand`}>
          {/* expanded row content */}
        </tr>
      );
    },
    [standardizedData, days, getEntryForDate, isWeekend, to24HourFormat]
  );

  const canSubmit =
    timesheetData?.status === Constants.Created ||
    timesheetData?.status === Constants.Rejected;

  return (
    <>
      <Snackbar
        open={snackbar.open}
        setOpen={(open) => setSnackbar({ ...snackbar, open })}
        message={snackbar.message}
        type={snackbar.type}
      />
      <div className=" bg-base-200 rounded-lg min-h-full">
        <div className="bg-base-100 rounded-lg shadow-sm overflow-hidden">
          {/* <div className="p-4 bg-base-200 text-base-content flex justify-between items-center">
            <h2 className="text-2xl font-bold">{TimelogTitle}</h2>
          </div> */}
          {/* <Grid
            columns={columns}
            data={gridData}
            tableWrapperClass="overflow-x-auto"
            tableClass="w-full border-collapse text-sm"
            theadClass="bg-base-200 text-base-content/60 border-b-2 border-[var(--border-subtle)]"
            expandable={isRowExpandable}
            renderExpandedContent={renderExpandedContent}
          /> */}
          <Grid
            columns={columns}
            data={gridData}
            tableWrapperClass="overflow-x-auto"
            tableClass="w-full border-collapse text-sm"
            theadClass="bg-base-200 text-base-content/70 border-b-2 border-[var(--border-subtle)]"
            renderExpandedContent={renderExpandedContent}
          />
          {/* {!readOnly && projectData.length > 0 && (
            <div className="p-4 bg-gray-50 border-t border-[var(--border-subtle)]">
              <button
                onClick={handleAddProject}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-600 hover:text-white transition font-semibold text-sm d"
              >
                Add Project
              </button>
            </div>
          )} */}
        </div>
      </div>
      <div className="sticky bottom-0 left-0 w-full flex flex-wrap justify-between items-center bg-[var(--bg-page,#f8fafc)] text-base-content px-4 py-3 gap-4 sm:gap-6 z-10 border-t border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 border border-holiday bg-holiday rounded-full"></div>
          <div>
            <p className="text-xs sm:text-sm opacity-70">Holiday</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-weekend border border-weekend  rounded-full"></div>
          <div>
            <p className="text-xs sm:text-sm opacity-70">Weekend</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-leave border border-leave rounded-full"></div>
          <div>
            <p className="text-xs sm:text-sm opacity-70">Leave</p>
          </div>
        </div>
        </div>
        <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-wfh rounded"></div>
          <div>
            <p className="text-primary font-medium text-base sm:text-sm">
              {hourTotals.billable.toFixed(2)} Hrs
            </p>
            <p className="text-xs sm:text-sm opacity-70">Billable</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-success rounded"></div>
          <div>
            <p className="text-success font-medium text-base sm:text-sm">
              {hourTotals.nonBillable.toFixed(2)} Hrs
            </p>
            <p className="text-xs sm:text-sm opacity-70">Non-Billable</p>
          </div>
        </div>
        <div className="px-3 py-1.5 sm:px-4 sm:py-2 bg-base-300 rounded text-sm sm:text-base">
          <span className="font-medium">Total: </span>
          <span className="text-base sm:text-lg font-semibold">
            {hourTotals.totalHours.toFixed(2)} Hrs
          </span>
        </div>
        {canSubmit && (
          <button
            onClick={handleSubmit}
            className="btn btn-primary btn-sm sm:btn-md shadow font-semibold"
          >
            Submit
          </button>
        )}
        </div>
        
        
      </div>
    </>
  );
}

export default React.memo(TimelogTable);
