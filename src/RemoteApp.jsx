import React from "react";
import AppRoutes from "./AppRoutes";
import "./index.css";

// Wrap in tms-root div for CSS scoping when loaded as remote micro-frontend
const RemoteApp = () => (
    <div id="tms-root">
        <AppRoutes />
    </div>
);

export default RemoteApp;
