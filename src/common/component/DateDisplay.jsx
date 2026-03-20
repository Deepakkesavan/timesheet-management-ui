import React, { useState, useEffect, useRef } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

function useOutsideClick(ref, callback) {
  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        callback?.();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ref, callback]);
}

function isSameDay(date1, date2) {
  if (!date1 || !date2) return false;
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function DateDisplay({
  type = "date",
  value = new Date(),
  onChange,
  color = "var(--color-primary)",
  showNavigation = false,
}) {
  const [selected, setSelected] = useState(value);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  useOutsideClick(wrapperRef, () => setOpen(false));

  const handleChange = (newValue) => {
    setSelected(newValue);
    onChange?.(newValue);
  };

  const handleNavigation = (direction) => {
    // If range (weekly), move both start and end by 7 days
    if (type === "range" && selected?.start && selected?.end) {
      const newStart = new Date(selected.start);
      const newEnd = new Date(selected.end);
      newStart.setDate(newStart.getDate() + 7 * direction);
      newEnd.setDate(newEnd.getDate() + 7 * direction);

      const newRange = { start: newStart, end: newEnd };
      setSelected(newRange);
      onChange?.(newRange); // ✅ This triggers Timelogs' handleRangeChange
      return;
    }

    // Non-range (date, month, year)
    if (!(selected instanceof Date)) return;

    const newDate = new Date(selected);
    if (type === "date") {
      newDate.setDate(newDate.getDate() + direction);
    } else if (type === "month-year") {
      newDate.setMonth(newDate.getMonth() + direction);
    } else if (type === "year") {
      newDate.setFullYear(newDate.getFullYear() + direction);
    }

    handleChange(newDate);
  };

  const handlePrevious = () => handleNavigation(-1);
  const handleNext = () => handleNavigation(1);

  const formatDisplay = () => {
    if (type === "range") {
      const start = selected?.start;
      const end = selected?.end;
      if (start && end)
        return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
      if (start) return start.toLocaleDateString();
      return "Select a date range";
    }
    if (type === "month-year" && selected instanceof Date) {
      return `${months[selected.getMonth()]} ${selected.getFullYear()}`;
    }
    if (type === "year" && selected instanceof Date) {
      return selected.getFullYear();
    }
    if (selected instanceof Date) {
      return selected.toLocaleDateString();
    }
    return "Select a date";
  };

  return (
    <div ref={wrapperRef} className="relative inline-block">
      <div className="flex items-center bg-base-200/50 rounded-lg p-0.5 border border-[var(--border-subtle,rgba(0,0,0,0.1))] hover:border-[var(--border-subtle,rgba(0,0,0,0.1))] transition-all duration-200 shadow-sm">
        {showNavigation && (
          <button
            onClick={handlePrevious}
            className="p-1.5 text-[var(--text-muted)] hover:text-base-content border-0 bg-transparent hover:bg-base-100 rounded-md transition-all disabled:opacity-30 cursor-pointer"
            aria-label="Previous"
          >
            <ChevronLeft size={14} />
          </button>
        )}

        <button
          onClick={() => setOpen((o) => !o)}
          className={`flex items-center justify-center p-1.5 text-[var(--text-muted)] hover:text-base-content hover:bg-base-100 border-0 bg-transparent transition-all cursor-pointer
            ${!showNavigation ? "rounded-md" : "mx-0.5 rounded-md"}`}
        >
          <Calendar size={14} />
        </button>

        {showNavigation && (
          <button
            onClick={handleNext}
            className="p-1.5 text-[var(--text-muted)] hover:text-base-content hover:bg-base-100 rounded-md border-0 bg-transparent transition-all disabled:opacity-30 cursor-pointer"
            aria-label="Next"
          >
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-50 bg-base-100 border border-[var(--border-subtle,rgba(0,0,0,0.1))] p-3 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] mt-2 w-64 animate-in fade-in slide-in-from-top-2 duration-200">
          {type === "date" && (
            <DatePicker
              value={selected}
              onChange={(d) => {
                handleChange(d);
                setOpen(false);
              }}
              color={color}
            />
          )}
          {type === "month-year" && (
            <MonthYearPicker
              value={selected}
              onChange={(d) => {
                handleChange(d);
                setOpen(false);
              }}
              color={color}
            />
          )}
          {type === "year" && (
            <YearPicker
              value={selected}
              onChange={(d) => {
                handleChange(d);
                setOpen(false);
              }}
              color={color}
            />
          )}
          {type === "range" && (
            <RangePicker
              value={selected}
              onChange={(range) => {
                handleChange(range);
                if (range.start && range.end) {
                  setOpen(false);
                }
              }}
              color={color}
            />
          )}
        </div>
      )}
    </div>
  );
}

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const daysOfWeek = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function MonthYearPicker({ value, onChange, color }) {
  const [year, setYear] = useState(value.getFullYear());

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <button
          onClick={() => setYear((y) => y - 1)}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="text-xs font-bold text-gray-700 tracking-tight">
          {year}
        </span>
        <button
          onClick={() => setYear((y) => y + 1)}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronRight size={15} />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {months.map((m, i) => (
          <button
            key={m}
            onClick={() => onChange(new Date(year, i, 1))}
            className={`text-[11px] py-1.5 rounded-md font-medium transition-all ${value.getMonth() === i && value.getFullYear() === year
              ? "text-white shadow-sm"
              : "text-base-content/60 hover:bg-gray-50 hover:text-gray-900"
              }`}
            style={{
              backgroundColor:
                value.getMonth() === i && value.getFullYear() === year
                  ? color
                  : "transparent",
            }}
          >
            {m.substring(0, 3)}
          </button>
        ))}
      </div>
    </div>
  );
}

function YearPicker({ value, onChange, color }) {
  const [yearBlock, setYearBlock] = useState(
    Math.floor(value.getFullYear() / 12) * 12
  );
  const years = Array.from({ length: 12 }, (_, i) => yearBlock + i);

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <button
          onClick={() => setYearBlock((y) => y - 12)}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="text-xs font-bold text-base-content tracking-tight">{`${years[0]} - ${years[11]}`}</span>
        <button
          onClick={() => setYearBlock((y) => y + 12)}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronRight size={15} />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {years.map((y) => (
          <button
            key={y}
            onClick={() => onChange(new Date(y, value.getMonth(), 1))}
            className={`text-[11px] py-1.5 rounded-md font-medium transition-all ${y === value.getFullYear()
              ? "text-white shadow-sm"
              : "text-base-content/60 hover:bg-gray-50 hover:text-gray-900"
              }`}
            style={{
              backgroundColor:
                y === value.getFullYear() ? color : "transparent",
            }}
          >
            {y}
          </button>
        ))}
      </div>
    </div>
  );
}

function DatePicker({
  value,
  onChange,
  color,
  startDate,
  endDate,
  hoverDate,
  onDayHover,
}) {
  const [viewDate, setViewDate] = useState(startDate || value || new Date());

  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const handlePrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const rangeColor = `${color}20`;

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <button
          onClick={handlePrevMonth}
          className="p-1 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="text-xs font-bold text-gray-700 tracking-tight">
          {months[month]} {year}
        </span>
        <button
          onClick={handleNextMonth}
          className="p-1 hover:bg-gray-100 rounded-md transition-symbols"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
        {daysOfWeek.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 text-center">
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const currentDate = new Date(year, month, day);

          const isSelected = isSameDay(value, currentDate);
          const isStart = isSameDay(startDate, currentDate);
          const isEnd = isSameDay(endDate, currentDate);
          const inRange =
            startDate &&
            endDate &&
            currentDate > startDate &&
            currentDate < endDate;
          const inHoverRange =
            startDate &&
            !endDate &&
            hoverDate &&
            ((currentDate > startDate && currentDate <= hoverDate) ||
              (currentDate < startDate && currentDate >= hoverDate));

          const baseStyle =
            "text-[11px] w-8 h-8 flex items-center border-0 bg-transparent justify-center rounded-lg transition-all duration-200 font-medium";
          let dayClasses =
            "text-base-content hover:bg-base-200 hover:text-base-content hover:scale-105 active:scale-95";
          let dayStyle = {};

          if (isStart || isEnd) {
            dayClasses = "text-white shadow-md z-10";
            dayStyle = { backgroundColor: color };
          } else if (inRange) {
            dayClasses = "rounded-none";
            dayStyle = { backgroundColor: rangeColor, color: color };
          } else if (inHoverRange) {
            dayClasses = "bg-base-300 text-[var(--text-muted)] rounded-none";
          } else if (isSelected) {
            dayClasses = "text-white shadow-md z-10 scale-105";
            dayStyle = { backgroundColor: color };
          }

          return (
            <button
              key={day}
              onClick={() => onChange(currentDate)}
              onMouseEnter={() => onDayHover?.(currentDate)}
              className={`${baseStyle} ${dayClasses} relative group`}
              style={dayStyle}
            >
              {day}
              {isSameDay(currentDate, new Date()) && !isSelected && (
                <div
                  className="absolute bottom-1 w-1 h-1 rounded-full border-0 bg-transparent"
                  style={{ backgroundColor: color }}
                ></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function getWeekRange(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 (Sun) to 6 (Sat)

  // Monday ko week ka start banane ke liye adjustment
  // Agar Sunday (0) hai toh usse -6 karke pichle Monday pe le jayenge
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);

  const start = new Date(d.setDate(diff));
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}
function RangePicker({ value, onChange, color }) {
  const [start, setStart] = useState(value?.start || null);
  const [end, setEnd] = useState(value?.end || null);
  const [hoverDate, setHoverDate] = useState(null);

  const handleSelect = (clickedDate) => {
    // Pura week calculate karo
    const range = getWeekRange(clickedDate);

    // Parent component (DateDisplay) ko naya range bhej do
    onChange(range);
  };

  return (
    <div onMouseLeave={() => setHoverDate(null)}>
      <DatePicker
        value={null}
        onChange={handleSelect}
        color={color}
        startDate={start}
        endDate={end}
        hoverDate={hoverDate}
        onDayHover={(date) => {
          if (start && !end) setHoverDate(date);
        }}
      />
      {/* <div className="mt-4 pt-3 border-t text-xs text-center text-neutral">
        {!start && "Select a start date"}
        {start && !end && "Select an end date"}
        {start && end && (
          <span>
            Selected:{" "}
            <span className="font-semibold">{start.toLocaleDateString()}</span>{" "}
            → <span className="font-semibold">{end.toLocaleDateString()}</span>
          </span>
        )}
      </div> */}
    </div>
  );
}

export default DateDisplay;
