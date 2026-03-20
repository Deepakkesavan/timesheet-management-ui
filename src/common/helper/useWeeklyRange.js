import { useMemo, useState } from "react";

export function useWeeklyRange() {
  const { firstDayOfWeek, lastDayOfWeek } = useMemo(() => {
    const today = new Date();
    const day = today.getDay();

    const start = new Date(today);
    start.setDate(today.getDate() - (day === 0 ? 6 : day - 1));

    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    return { firstDayOfWeek: start, lastDayOfWeek: end };
  }, []);

  const [range, setRange] = useState({
    start: firstDayOfWeek,
    end: lastDayOfWeek,
  });

  return { range, setRange };
}
