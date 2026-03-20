import React, { useState } from "react";
import DataService from "../../common/component/DataService";
import Grid from "../../common/component/Grid";
import Dialog from "../../common/component/Dialog";
import { useNavigate } from "react-router-dom";
import Snackbar from "../../common/component/Snackbar";
import DateDisplay from "../../common/component/DateDisplay";
import { APIRoutes } from "../../common/constants/routes";
import { Constants } from "../../common/constants/constants";
import NoData from "../../common/component/NoData";
import Loader from "../../common/component/Loader";
import Popup from "../Timelogs/Popup";
import { convertToTimesheetFormat } from "../../common/helper/convertToTimesheetFormat";
import TimelogTable from "../../common/component/TimelogTable";

function ApprovalTimesheet() {
  const navigate = useNavigate();
  const [PendingTimeSheetData, setPendingTimeSheetData] = useState([]);
  const [comment, setComment] = useState("");
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  const [isRejectedDialogOpen, setIsRejectedDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [apiConfig, setApiConfig] = useState(null);
  const [TimesheetApiConfig, setTimesheetApiConfig] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(false);
  const [currentDate, SetCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [openPopup, setOpenPopup] = useState(false);
  const [payload, setPayload] = useState(null);
  //  const [projectEnable, setProjectEnable] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success",
    position: "top-right",
  });

  const showSnackbar = (message, type = "success", position = "top-right") => {
    setSnackbar({ open: true, message, type, position });
  };

  const calenderRespose = (date) => {
    SetCurrentDate(date);
  };

  const handlePendingProjectError = (error) => {
    showSnackbar("Error fetching weekly timesheet data", "error");
    setLoading(false);
  };

  const handlePendingProjectSuccess = (data) => {
    if (data) {
      const formatted = data.map((item) => ({
        ...item,
      }));
      setPendingTimeSheetData(formatted);
      setLoading(false);
    }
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
    return `${formatDate(start)} - ${formatDate(end)}`;
  }

  function employeeInfo(employeeId, employeeFirstName, employeeLastName) {
    return `${employeeId} ${employeeFirstName} ${employeeLastName}`;
  }

  const handleView = (row) => {
    // open popup immediately (optional) — payload will show when ready
    setOpenPopup(true);
    // setProjectEnable(true);
    // call weekly preview backend using the row's periodStartDate
    setTimesheetApiConfig({
      enable: true,
      url: APIRoutes.TimesheetData,
      method: "POST",
      parameter: { Id: row.id },
    });
  };

  const handleApprove = (row) => {
    setSelectedRow(row);
    setIsApprovalDialogOpen(true);
  };

  const handleReject = (row) => {
    setSelectedRow(row);
    setIsRejectedDialogOpen(true);
  };

  const handleApiSuccess = (response) => {
    const statusText = response?.status ? response.status : "Processed";
    showSnackbar(`Timesheet ${statusText} successfully`, "success");
    console.log(selectedRow);
    if (selectedRow) {
      console.log(PendingTimeSheetData);
      setPendingTimeSheetData((prev) =>
        prev.filter((item) => item.id !== selectedRow.id)
      );
    }

    setIsApprovalDialogOpen(false);
    setIsRejectedDialogOpen(false);
    setApiConfig(null);
    setReloadFlag((prev) => !prev);
  };

  const handleApiError = (response) => {
    const statusText = response?.status || "Action Failed";
    showSnackbar(`Timesheet ${statusText}`, "error");
    setIsApprovalDialogOpen(false);
    setIsRejectedDialogOpen(false);
    setApiConfig(null);
  };

  const columns = [
    {
      field: "timesheetName",
      headerName: "Timesheet Name",
      cellClass: "text-left",
      headerStyle: {
        backgroundColor: "#E5E5F0",
        color: "#666666",
        textAlign: "left",
      },
    },
    {
      field: "employee",
      headerName: "Employee",
      cellClass: "text-center cursor-default",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "billableHours",
      headerName: "Billable Hours",
      cellClass: "text-center cursor-default",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "nonBillableHours",
      headerName: "Non-Billable Hours",
      cellClass: "text-center cursor-default",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },
    {
      field: "totalHours",
      headerName: "Total Hours",
      cellClass: "text-center cursor-default",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
    },

    {
      field: "status",
      headerName: "Status",
      cellClass: "text-center cursor-default",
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
    {
      field: "actions",
      headerName: "Actions",
      headerAlign: "center",
      cellAlign: "center",
      headerStyle: { backgroundColor: "#E5E5F0", color: "#666666" },
      renderCell: (row) => (
        <div className="flex justify-center gap-2">
          <div className="tooltip" data-tip="View">
            <button
              onClick={() => handleView(row)}
              className="px-3 py-1 text-sm text-[#2463eb] rounded hover:bg-[#2463eb1a] cursor-pointer"
            >
              <i className="ngce-eye-7"></i>
            </button>
          </div>
          <div className="tooltip" data-tip="Approve">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleApprove(row);
              }}
              className="px-3 py-1 text-sm text-[#21c45d] rounded hover:bg-[#21c45d1a] cursor-pointer"
            >
              <i className="ngce-ok-3"></i>
            </button>
          </div>
          <div className="tooltip" data-tip="Reject">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleReject(row);
              }}
              className="px-3 py-1 text-sm text-[#ef4343] rounded hover:bg-[#ef43431a] cursor-pointer"
            >
              <i className="ngce-cancel-1"></i>
            </button>
          </div>
        </div>
      ),
    },
  ];

  const handleCellClick = (row) => {
    console.log(row);
    if (isApprovalDialogOpen || isRejectedDialogOpen) return;
    setPayload(null);
  };

  const approvePayload = selectedRow
    ? {
        ...selectedRow,
        status: Constants.Approved,
        comments: comment,
      }
    : null;

  const rejectPayload = selectedRow
    ? {
        ...selectedRow,
        status: Constants.Rejected,
        comments: comment,
      }
    : null;

  return (
    <>
      {TimesheetApiConfig && (
        <DataService
          enable={TimesheetApiConfig.enable}
          url={TimesheetApiConfig.url}
          method={TimesheetApiConfig.method}
          parameter={TimesheetApiConfig.parameter}
          onSuccess={(resp) => {
            const backend = resp.result ?? resp;
            setPayload(backend);
            // stop the API config so it won't refire; keeps DataService disabled
            setTimesheetApiConfig(null);
          }}
          onError={(err) => {
            setTimesheetApiConfig(null);
            // optionally show snackbar / close popup
          }}
        />
      )}
      {apiConfig && (
        <DataService
          enable={true}
          url={apiConfig.url}
          method="PATCH"
          parameter={[apiConfig.parameter]}
          onSuccess={handleApiSuccess}
          onError={handleApiError}
        />
      )}

      <DataService
        enable={true}
        url={APIRoutes.ApprovalPendingMonthlyTimesheet}
        method="POST"
        parameter={{ timesheetStatus: Constants.Pending, date: currentDate }}
        onSuccess={handlePendingProjectSuccess}
        onError={handlePendingProjectError}
        refresh={reloadFlag}
      />

      <Snackbar
        open={snackbar.open}
        setOpen={(open) => setSnackbar({ ...snackbar, open })}
        message={snackbar.message}
        type={snackbar.type}
        position={snackbar.position}
        duration={3000}
      />
      <div className="relative">
        <Loader loading={loading} minTime="800" />
        <div className="flex items-center gap-3 mb-8 justify-center">
          <DateDisplay
            type="month-year"
            color="var(--color-primary)"
            value={currentDate}
            showNavigation={true}
            onChange={calenderRespose}
          />
          <p className="text-gray-700 font-medium">
            {currentDate.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>

        {PendingTimeSheetData && PendingTimeSheetData.length > 0 ? (
          <>
            <Grid
              columns={columns}
              data={PendingTimeSheetData}
              onCellClick={handleCellClick}
              tableClass="border-0"
              theadClass="bg-gray-200 text-gray-700"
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
                  projectData={[]}
                  TimelogTitle="Weekly Timesheet"
                />
              ) : (
                <div className="p-6 text-center text-gray-500">Loading...</div>
              )}
            </Popup>
          </>
        ) : (
          <NoData message={"No Data Found"} />
        )}
      </div>

      {/* APPROVE DIALOG */}
      <Dialog
        id="approval-dialog"
        isOpen={isApprovalDialogOpen}
        onClose={setIsApprovalDialogOpen}
        showHeader={true}
        showFooter={false}
        width="w-[450px]"
        height="h-auto"
      >
        <p className="text-gray-600 mb-3">
          Are you sure you want to approve this timesheet?
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment (optional)"
          className="w-full border border-gray-300 rounded p-2 mb-3 text-sm"
          rows={3}
        />
        <div className="flex gap-3 justify-end">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setIsApprovalDialogOpen(false)}
          >
            No
          </button>
          <button
            className="btn hover:bg-[#21c45d1a] border-[#21c45d] btn-sm"
            onClick={() => {
              if (!selectedRow) return;
              setApiConfig({
                url: APIRoutes.UpdateEmpTimehseet,
                parameter: approvePayload,
              });
              setComment("");
            }}
          >
            Yes
          </button>
        </div>
      </Dialog>

      {/* REJECT DIALOG */}
      <Dialog
        id="reject-dialog"
        isOpen={isRejectedDialogOpen}
        onClose={setIsRejectedDialogOpen}
        showHeader={true}
        showFooter={false}
        width="w-[450px]"
        height="h-auto"
      >
        <p className="text-gray-600 mb-3">
          Are you sure you want to reject this timesheet?
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment (required)"
          className="w-full border border-gray-300 rounded p-2 mb-3 text-sm"
          rows={3}
        />
        <div className="flex gap-3 justify-end">
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setIsRejectedDialogOpen(false)}
          >
            No
          </button>
          <button
            className="btn hover:bg-[#ef43431a] border-[#ef4343] btn-sm"
            onClick={() => {
              if (!selectedRow) return;
              if (!comment.trim()) {
                showSnackbar(
                  "Comment is required to reject the timesheet",
                  "error"
                );
                return;
              }
              setApiConfig({
                url: APIRoutes.UpdateEmpTimehseet,
                parameter: rejectPayload,
              });
              setComment("");
            }}
          >
            Yes
          </button>
        </div>
      </Dialog>
    </>
  );
}

export default ApprovalTimesheet;
