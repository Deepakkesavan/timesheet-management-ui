import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Tabs from "../../common/component/Tabs";

function Mainpage() {
  const myTabs = [
    { label: "Timelogs", path: "timelogs" },
    { label: "Timesheets", path: "timesheets" },
    { label: "Approval Timesheet", path: "approvalTimesheet" },
  ];

  return (
    <div className="mt-5 h-full">
      <Outlet />
    </div>
  );
}

export default Mainpage;
