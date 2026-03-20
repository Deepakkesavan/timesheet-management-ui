import React, { useEffect, useState, useRef } from "react";

import PropTypes from "prop-types";
const Loader = ({
  loading,
  className = "loading loading-bars loading-md",
  minTime = 600,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const parent = loaderRef.current?.parentElement;

    if (loading) {
      setIsVisible(true);
      if (parent)
        parent.classList.add(
          "blur-sm",
          "pointer-events-none",
          "transition-all",
          "duration-300"
        );
      // Ensure loader shows at least minTime
      clearTimeout(timerRef.current);
    } else {
      timerRef.current = setTimeout(() => {
        setIsVisible(false);
        if (parent)
          parent.classList.remove(
            "blur-sm",
            "pointer-events-none",
            "transition-all",
            "duration-300"
          );
      }, minTime);
    }

    return () => clearTimeout(timerRef.current);
  }, [loading, minTime]);

  const loaderRef = useRef(null);

  if (!isVisible) return null;

  return (
    <div
      ref={loaderRef}
      className="absolute inset-0 flex justify-center items-center z-[9999]"
    >
      <div className="bg-base-200/50 absolute inset-0 backdrop-blur-[2px]"></div>
      <span className={className}></span>
    </div>
  );
};
Loader.propTypes = {
  loading: PropTypes.bool,
  className: PropTypes.string,
  minTime: PropTypes.number,
};

export default Loader;
