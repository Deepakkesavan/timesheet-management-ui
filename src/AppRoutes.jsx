import React from "react";
import {
  createMemoryRouter,
  RouterProvider,
  redirect,
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Mainpage from "./page/MainPage/Mainpage";
import Timelogs from "./page/Timelogs/Timelogs";
import Timesheets from "./page/Timesheets/Timesheets";
import ApprovalTimesheet from "./page/ApprovalTimesheet/ApprovalTimesheet";

// const router = createMemoryRouter([
//   {
//     path: "/",
//     Component: Mainpage,
//     children: [
//       {
//         index: true,
//         loader: () => redirect("timelogs"),
//       },
//       { path: "timelogs", Component: Timelogs },
//       { path: "timesheets", Component: Timesheets },
//       { path: "approvalTimesheet", Component: ApprovalTimesheet },
//     ],
//   },
//   {
//     basename: "/tms",
//   },
// ]);

function AppRoutes() {
  return (
    <BrowserRouter basename="/workforce/tms">
      <Routes>
        <Route path="/" element={<Mainpage />}>
          <Route index element={<Navigate to="timelogs" />} />
          <Route path="timelogs" element={<Timelogs />} />
          <Route path="timesheets" element={<Timesheets />} />
          <Route path="approvals" element={<ApprovalTimesheet />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
