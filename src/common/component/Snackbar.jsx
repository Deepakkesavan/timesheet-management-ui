import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";

const positionClasses = {
  "top-left": "top-5 left-5",
  "top-center": "top-5 left-1/2 transform -translate-x-1/2",
  "top-right": "top-5 right-5",
  "bottom-left": "bottom-5 left-5",
  "bottom-center": "bottom-5 left-1/2 transform -translate-x-1/2",
  "bottom-right": "bottom-5 right-5",
};

function Snackbar({
  message,
  type = "success",
  open,
  setOpen,
  duration = 3000,
  position = "top-right",
}) {
  const [show, setShow] = useState(open);

  useEffect(() => {
    if (open) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(() => setOpen(false), 300); // wait for animation to finish
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [open, duration, setOpen]);

  if (!open) return null;

  return (
    <div className={`fixed z-50 ${positionClasses[position]} w-auto max-w-lg`}>
      <div
        className={`
          transform transition-all duration-300 ease-in-out
          ${show ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0"}
          px-6 py-4 rounded-xl shadow-2xl
          ${type === "success" ? "bg-green-600" : "bg-red-600"}
          text-white font-semibold text-sm
          min-h-[60px] flex items-center
          min-w-[500px] 
        `}
      >
        {message}
      </div>
    </div>
  );
}

Snackbar.propTypes = {
  message: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
  type: PropTypes.oneOf(["success", "error", "warning", "info"]),
  open: PropTypes.bool,
  setOpen: PropTypes.func,
  duration: PropTypes.number,
  position: PropTypes.oneOf([
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
  ]),
};

export default Snackbar;
