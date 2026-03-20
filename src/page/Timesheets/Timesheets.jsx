import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DataService from "../../common/component/DataService";
import Grid from "../../common/component/Grid";
import DateDisplay from "../../common/component/DateDisplay";
import { APIRoutes } from "../../common/constants/routes";
import NoData from "../../common/component/NoData";
import Loader from "../../common/component/Loader";
import Popup from "../Timelogs/Popup";
import TimelogTable from "../../common/component/TimelogTable";
import { convertToTimesheetFormat } from "../../common/helper/convertToTimesheetFormat";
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

    // 🔹 WFH only
    WFH[day] = entry.wfhHours ?? 0;

    // 🔹 Projects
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
  console.log("Finallll", Object.values(projectMap));
  return {
    periodStartDate: data.periodStartDate,
    periodEndDate: data.periodEndDate,
    timelog, // backend recalculates
    WFH,
    projectDetails: Object.values(projectMap),
  };
}

function Timesheets() {
  const navigate = useNavigate();
  const [TimesheetData, setTimesheetData] = useState([]);
  const [projectData, setProjectData] = useState([]);
  const [projectEnable, setProjectEnable] = useState(false);
  const [currentDate, SetCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [openPopup, setOpenPopup] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  // Add these near your other useState declarations
  const [apiConfig, setApiConfig] = useState(null);
  const [payload, setPayload] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [addEnabled, setAddEnabled] = useState(false);
  const [monthlyTimesheetDataEnabled, setmonthlyTimesheetDataEnabled] =
    useState(true);
  const [loadingStates, setLoadingStates] = useState({
    catalog: true,
    project: true,
    weekly: true,
  });

  const calenderRespose = (date) => {
    SetCurrentDate(date);
    setmonthlyTimesheetDataEnabled(true);
  };
  console.log("Dtae", currentDate);
  const handleProjectSuccess = (data) => {
    setProjectData(data?.result ?? data);
    console.log("projectData", data);
    setProjectEnable(false);
  };

  function formatTimesheetLabel(periodStartDate, periodEndDate) {
    const start = new Date(periodStartDate);
    const end = new Date(periodEndDate);
    const formatDate = (date) => {
      const day = String(date.getDate()).padStart(2, "0");
      const month = date.toLocaleString("en-US", { month: "short" });
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    };

    return `Timesheet (${formatDate(start)} - ${formatDate(end)})`;
  }

  function employeeInfo(employeeId, employeeFirstName, employeeLastName) {
    return `${employeeId} ${employeeFirstName} ${employeeLastName}`;
  }

  const columns = [
    {
      field: "timesheetName",
      headerName: "Timesheet Name",
      cellClass: "text-left cursor-pointer",
      headerStyle: {
        backgroundColor: "#E5E5F0",
        color: "#666666",
        textAlign: "left",
      },
    },
    {
      field: "employee",
      headerName: "Employee",
      cellClass: "text-center cursor-pointer",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "billableHours",
      headerName: "Billable Hours",
      cellClass: "text-center cursor-pointer",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "nonBillableHours",
      headerName: "Non-Billable Hours",
      cellClass: "text-center cursor-pointer",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "totalHours",
      headerName: "Total Hours",
      cellClass: "text-center cursor-pointer",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "comments",
      headerName: "Comments",
      cellClass: "text-center cursor-pointer",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "status",
      headerName: "Status",
      cellClass: "text-center cursor-pointer",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
      renderCell: (row) => {
        const value = String(row.status || "").toLowerCase();
        const statusStyles = {
          approved: "bg-green-100 text-green-700 border border-green-300",
          pending: "bg-amber-50 text-amber-600 border border-amber-200",
          rejected: "bg-red-50 text-red-600 border border-red-200",
          draft: "bg-gray-100 text-gray-500 border border-gray-200",
        };
        return (
          <span
            className={`px-4 py-1 rounded-full text-sm font-medium ${
              statusStyles[value] || "bg-gray-100"
            }`}
          >
            {row.status}
          </span>
        );
      },
    },
  ];
  const handleTimeSheetSuccess = (data) => {
    if (data) {
      const formatted = data.map((item) => ({
        ...item,
      }));
      setTimesheetData(formatted);
      setLoading(false);
    }
    setmonthlyTimesheetDataEnabled(false);
  };

  const handleTimeSheetError = (error) => {
    setLoading(false);
  };
  const handleCellClick = (row) => {
    // reset previous payload while loading new one
    setPayload(null);

    // open popup immediately (optional) — payload will show when ready
    setOpenPopup(true);
    setProjectEnable(true);
    // call weekly preview backend using the row's periodStartDate
    setApiConfig({
      enable: true,
      url: APIRoutes.TimesheetData,
      method: "POST",
      parameter: { Id: row.id },
    });
  };

  const submittedWeeklyData = (finalPayload, calculateCumulativeHours) => {
    console.log("final payload", finalPayload);
    const backendPayload = convertForSubmit(
      finalPayload,
      calculateCumulativeHours
    );

    setPayload(backendPayload);
    setAddEnabled(true);
    setLoadingStates((prev) => ({ ...prev, submit: true }));
    setOpenPopup(false);
    setmonthlyTimesheetDataEnabled(true);
  };

  return (
    <>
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
          setLoadingStates((prev) => ({ ...prev, submit: false }));
        }}
        onError={(err) => {
          showSnackbar(err.response.data.Error[0].Message, "error");
          setSubmitSuccess(false);
          setAddEnabled(false);
          setLoadingStates((prev) => ({ ...prev, submit: false }));
        }}
      />
      {/* Weekly preview API (fires when weeklyApiConfig is set) */}
      {apiConfig && (
        <DataService
          enable={apiConfig.enable}
          url={apiConfig.url}
          method={apiConfig.method}
          parameter={apiConfig.parameter}
          onSuccess={(resp) => {
            const backend = resp.result ?? resp;
            setPayload(backend);
            // stop the API config so it won't refire; keeps DataService disabled
            setApiConfig(null);
          }}
          onError={(err) => {
            setApiConfig(null);
            // optionally show snackbar / close popup
          }}
        />
      )}

      <DataService
        enable={monthlyTimesheetDataEnabled}
        url={APIRoutes.AllMonthlyTimesheet}
        method="POST"
        parameter={{ date: currentDate, timesheetType: "month" }}
        onSuccess={handleTimeSheetSuccess}
        onError={handleTimeSheetError}
      />
      <DataService
        enable={projectEnable}
        url={APIRoutes.Project}
        method="POST"
        parameter={{}}
        onSuccess={handleProjectSuccess}
      />
      <div className="relative h-full">
        <Loader loading={loading} minTime="800" />
        <div className="flex items-center gap-3 mb-8 justify-center">
          <DateDisplay
            type="month-year"
            color="var(--color-primary)"
            value={currentDate}
            onChange={calenderRespose}
            showNavigation={true}
          />
          <p className="text-gray-500 text-xs font-semibold tracking-wide uppercase">
            {currentDate.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
        {TimesheetData && TimesheetData.length > 0 ? (
          <>
            <Grid
              columns={columns}
              data={TimesheetData}
              onCellClick={handleCellClick}
              tableClass="border-0"
              theadClass="bg-gray-200 text-gray-700"
              wrapperClass=""
            />
            <Popup
              open={openPopup}
              onClose={() => {
                setOpenPopup(false);
                setPayload(null);
              }}
              title="Timesheet"
              width="max-w-6xl"
            >
              {payload ? (
                <TimelogTable
                  type="week"
                  timesheetData={convertToTimesheetFormat(payload)}
                  projectData={projectData}
                  TimelogTitle="Weekly Timesheet"
                  onSubmit={submittedWeeklyData}
                />
              ) : (
                <div className="p-6 text-center text-gray-500">Loading...</div>
              )}
            </Popup>
          </>
        ) : (
          <NoData message={"No Data Found"}></NoData>
        )}
      </div>
    </>
  );
}

export default Timesheets;
