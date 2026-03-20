import DataService from "../../common/component/DataService";
import DateDisplay from "../../common/component/DateDisplay";
import Loader from "../../common/component/Loader";
import NoData from "../../common/component/NoData";
import { useLocation } from "react-router-dom";
import TimelogTable from "../../common/component/TimelogTable";
import { buildWeeklyPreviewConfig } from "../../common/helper/buildWeeklyPreviewConfig";
import { useApiFlags } from "../../common/helper/useApiFlags";
import { useTimelogMode } from "../../common/helper/useTimelogMode";
import { useWeeklyRange } from "../../common/helper/useWeeklyRange";

import { useWeeklySubmit } from "../../common/helper/useWeeklySubmit";
import React, { useEffect, useState } from "react";

function Timelog() {
  const location = useLocation();
  const { type, row } = location.state || {};

  const [timelogData, setTimelogData] = useState(null);
  const [projectData, setProjectData] = useState([]);

  const { range, setRange } = useWeeklyRange();
  const { apiEnable, isLoading, enableApi, disableApi } = useApiFlags();

  const { payload, submitSuccess, setSubmitSuccess, submitWeeklyData } =
    useWeeklySubmit({
      enableSubmit: () => enableApi("submit"),
    });

  useTimelogMode({
    type,
    row,
    setTimelogData,
    disableWeekly: () => disableApi("weekly"),
  });

  /* ---------- Weekly preview ---------- */
  useEffect(() => {
    const config = buildWeeklyPreviewConfig(range);
    if (!config) return;

    setApiConfig(config);
    enableApi("weekly");
  }, [range]);

  return (
    <div className="p-3 bg-[var(--bg-page)] h-full">
      <DataService
        enable={apiEnable.project}
        url={APIRoutes.Project}
        method="POST"
        parameter={{}}
        onSuccess={(data) => {
          setProjectData(data?.result ?? data);
          disableApi("project");
        }}
      />

      {apiConfig && (
        <DataService
          enable={apiEnable.weekly}
          {...apiConfig}
          onSuccess={(resp) => {
            setTimelogData(convertToTimesheetFormat(resp.result ?? resp));
            disableApi("weekly");
          }}
        />
      )}

      <DataService
        enable={apiEnable.submit}
        url={APIRoutes.Add}
        method="POST"
        parameter={payload}
        onSuccess={() => {
          setSubmitSuccess(true);
          disableApi("submit");
        }}
        onError={() => disableApi("submit")}
      />

      <Loader loading={isLoading} />

      {!isLoading &&
        (timelogData ? (
          <>
            <DateDisplay type="range" value={range} onChange={setRange} />
            <TimelogTable
              timesheetData={timelogData}
              projectData={projectData}
              onSubmit={submitWeeklyData}
              disableSubmit={submitSuccess}
            />
          </>
        ) : (
          <NoData message="No Timesheet Data" />
        ))}
    </div>
  );
}

export default Timelog;
