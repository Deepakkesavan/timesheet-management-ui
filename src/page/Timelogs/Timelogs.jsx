import React, { useEffect, useState, useMemo, useCallback } from "react";
import NoData from "../../common/component/NoData";
import DataService from "../../common/component/DataService";
import { useLocation } from "react-router-dom";
import TimelogTable from "../../common/component/TimelogTable";
import { APIRoutes } from "../../common/constants/routes";
import DateDisplay from "../../common/component/DateDisplay";
import { Constants } from "../../common/constants/constants";
import Snackbar from "../../common/component/Snackbar";
import Loader from "../../common/component/Loader";
import { convertToTimesheetFormat } from "../../common/helper/convertToTimesheetFormat";

// function convertForSubmit(data, calculateCumulativeHours) {
//   const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

//   const timelog = {};
//   const WFH = {};
//   const projectMap = {};

//   days.forEach((d) => {
//     timelog[d] = 0;
//     WFH[d] = 0;
//   });

//   data.timesheetEntries.forEach((entry) => {
//     const dateObj = new Date(entry.date);
//     const day = dateObj.toLocaleDateString("en-US", { weekday: "short" });
//     const d = day === "Thu" ? "Thu" : day;

//     const cumulative = calculateCumulativeHours(dateObj) || 0;
//     timelog[d] = cumulative;

//     WFH[d] = entry.wfhHours ?? 0;

//     entry.timesheetEntryProjects.forEach((p) => {
//       if (!projectMap[p.projectCode]) {
//         projectMap[p.projectCode] = {
//           projectCode: p.projectCode,
//           jobId: p.jobId,
//           Mon: 0,
//           Tue: 0,
//           Wed: 0,
//           Thu: 0,
//           Fri: 0,
//           Sat: 0,
//           Sun: 0,
//         };
//       }

//       projectMap[p.projectCode][d] += p.hours ?? 0;
//     });
//   });

//   const result = {
//     periodStartDate: data.periodStartDate,
//     periodEndDate: data.periodEndDate,
//     totalHours: data.totalHours,
//     billable: data.billable,
//     nonBillable: data.nonBillable,
//     timelog,
//     WFH,
//   };

//   const projectDetails = Object.values(projectMap);

//   if (projectDetails.length > 0) {
//     result.projectDetails = projectDetails;
//   }

//   return result;
// }
function convertForSubmit(data) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const timelog = {};
  const WFH = {};
  const projectMap = {};

  days.forEach((d) => {
    timelog[d] = 0;
    WFH[d] = 0;
  });

  data.timesheetEntries.forEach((entry) => {
    const date = new Date(entry.date);
    const day = date.toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    });

    WFH[day] = entry.wfhHours ?? 0;

    (entry.timesheetEntryProjects || []).forEach((p) => {
      const key = `${p.projectCode}-${p.jobId}`;

      if (!projectMap[key]) {
        projectMap[key] = {
          projectCode: p.projectCode,
          projectName: p.projectName,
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
    timelog, // backend recalculates
    WFH,
    projectDetails: Object.values(projectMap),
  };
}

function Timelogs() {
  const location = useLocation();
  const { type, row } = location.state || {};

  /* States */
  const [addEnabled, setAddEnabled] = useState(false);
  const [payload, setPayload] = useState(null);
  const [catalogEnable, setCatalogEnable] = useState(true);
  const [projectEnable, setProjectEnable] = useState(true);
  const [weeklyEnable, setWeeklyEnable] = useState(false);
  const [timelogData, setTimelogData] = useState(null);
  const [projectData, setProjectData] = useState([]);
  const [apiConfig, setApiConfig] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [loadingStates, setLoadingStates] = useState({
    catalog: true,
    project: true,
    weekly: true,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success",
  });

  const showSnackbar = (message, type = "success") => {
    setSnackbar({ open: true, message, type });
  };

  // Date Range (Default Weekly)
  const { firstDayOfWeek, lastDayOfWeek } = useMemo(() => {
    const today = new Date();
    const currentDay = today.getDay();

    const first = new Date(today);
    first.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));

    first.setHours(0, 0, 0, 0);

    const last = new Date(first);
    last.setDate(first.getDate() + 6);
    last.setHours(23, 59, 59, 999);

    return { firstDayOfWeek: first, lastDayOfWeek: last };
  }, []);

  const [range, setRange] = useState({
    start: firstDayOfWeek,
    end: lastDayOfWeek,
  });

  const handleRangeChange = (selectedRange) => {
    setRange(selectedRange);
    setWeeklyEnable(true);
  };

  /* -------------------------------------------------------
     Load Mode: Do we load API or Edit Mode data?
  --------------------------------------------------------*/
  useEffect(() => {
    if (type === Constants.Week && row) {
      const converted = convertToTimesheetFormat(row);
      setTimelogData(converted);
      setLoadingStates((prev) => ({ ...prev, weekly: false }));
      return;
    }

    setWeeklyEnable(true);
  }, [type, row]);

  useEffect(() => {
    if (!range.start) return;
    // const startDate = range.start.toISOString().split("T")[0];
    const startDate = range.start.toLocaleDateString("en-CA");
    setApiConfig({
      url: APIRoutes.WeeklyPreviewTimesheet,
      method: "POST",
      parameter: {
        date: startDate,
        timesheetType: Constants.Week,
      },
    });
    setWeeklyEnable(true);
    setLoadingStates((prev) => ({ ...prev, weekly: true }));
  }, [range]);

  /* -------------------------------------------------------
     Catalog API
  --------------------------------------------------------*/
  const handleCatalogSuccess = (data) => {
    setLoadingStates((prev) => ({ ...prev, catalog: false }));
    setCatalogEnable(false);
  };

  /* -------------------------------------------------------
     Project API
  --------------------------------------------------------*/
  const handleProjectSuccess = (data) => {
    setProjectData(data?.result ?? data);
    setLoadingStates((prev) => ({ ...prev, project: false }));
    setProjectEnable(false);
  };

  // Memoized display date
  const displayDateRange = useMemo(() => {
    if (!range.start || !range.end) return "";
    return `${range.start.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })} - ${range.end.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`;
  }, [range]);

  /* -------------------------------------------------------
     Weekly Timesheet API SUCCESS
  --------------------------------------------------------*/
  const handleTimeSheetSuccess = (resp) => {
    const backend = resp.result ?? resp;
    const converted = convertToTimesheetFormat(backend);

    setTimelogData(converted);
    setWeeklyEnable(false);
    setLoadingStates((prev) => ({ ...prev, weekly: false }));
    // setTimelogData((prev) => ({
    //   ...prev,
    //   status: Constants.Pending,
    // }));
  };

  /* -------------------------------------------------------
     Submit
  --------------------------------------------------------*/
  const submittedWeeklyData = (finalPayload, calculateCumulativeHours) => {
    const backendPayload = convertForSubmit(
      finalPayload,
      calculateCumulativeHours
    );

    setPayload(backendPayload);
    setAddEnabled(true);
    setLoadingStates((prev) => ({ ...prev, submit: true }));
  };

  const isLoading = useMemo(
    () => Object.values(loadingStates).some((s) => s === true),
    [loadingStates]
  );
  const hasRequiredData = !!timelogData;

  return (
    <div className="relative p-3 h-full bg-[var(--bg-page,#f8fafc)]">
      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type={snackbar.type}
        setOpen={(open) => setSnackbar({ ...snackbar, open })}
      />

      {/* Catalog API */}
      <DataService
        enable={catalogEnable}
        url={APIRoutes.Catalogs}
        method="POST"
        parameter={{}}
        onSuccess={handleCatalogSuccess}
      />

      {/* Project API */}
      <DataService
        enable={projectEnable}
        url={APIRoutes.Project}
        method="POST"
        parameter={{}}
        onSuccess={handleProjectSuccess}
      />

      {/* Weekly API */}
      {apiConfig && (
        <DataService
          enable={weeklyEnable}
          url={apiConfig.url}
          method={apiConfig.method}
          parameter={apiConfig.parameter}
          onSuccess={handleTimeSheetSuccess}
        />
      )}

      {/* Submit Weekly Timesheet API */}
      <DataService
        enable={addEnabled}
        url={APIRoutes.Add}
        method="POST"
        parameter={payload}
        onSuccess={(resp) => {
          showSnackbar("Timesheet submitted successfully!");
          setSubmitSuccess(true);
          setAddEnabled(false);
          setTimelogData((prev) => ({
            ...prev,
            status: Constants.Pending, // or Submitted if backend uses that
          }));
          setLoadingStates((prev) => ({ ...prev, submit: false }));
        }}
        onError={(err) => {
          console.log(err);
          showSnackbar(err, "error");
          setSubmitSuccess(false);
          setAddEnabled(false);
          setLoadingStates((prev) => ({ ...prev, submit: false }));
        }}
      />

      <Loader loading={isLoading} />

      {!isLoading && hasRequiredData ? (
        <>
          <div className="flex items-center justify-center gap-3 my-4">
            <DateDisplay
              type="range"
              color="var(--color-primary)"
              value={range}
              showNavigation={true}
              onChange={handleRangeChange}
            />
            {displayDateRange && (
              <p className="text-base-content/50 text-xs font-semibold tracking-wide uppercase">
                {displayDateRange}
              </p>
            )}
          </div>

          <TimelogTable
            timesheetData={timelogData}
            projectData={projectData}
            TimelogTitle="Weekly Timesheet"
            onSubmit={submittedWeeklyData}
          />
        </>
      ) : (
        !isLoading && <NoData message="No Timesheet Data" />
      )}
    </div>
  );
}

export default React.memo(Timelogs);
