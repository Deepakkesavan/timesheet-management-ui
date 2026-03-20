import { useEffect } from "react";
import { convertToTimesheetFormat } from "./convertToTimesheetFormat";
import { Constants } from "../constants/constants";

export function useTimelogMode({ type, row, setTimelogData, disableWeekly }) {
  useEffect(() => {
    if (type === Constants.Week && row) {
      setTimelogData(convertToTimesheetFormat(row));
      disableWeekly();
    }
  }, [type, row]);
}
