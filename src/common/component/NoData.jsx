import React from "react";
import MediaImage from "../../assets/Media.png";

import PropTypes from "prop-types";

function NoData(props) {
  const { message } = props;
  return (
    <div className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--border-subtle,rgba(0,0,0,0.1))] rounded-xl py-5 bg-base-100">
      {/* <i className="ngce-home"/> */}
      <img src={MediaImage} alt="No Data" className="w-50 h-45" style={{ backgroundColor: "var(--bg-page)" }} />
      <p className="text-[var(--text-muted)] text-center text-lg">{message}</p>
    </div>
  );
}
NoData.propTypes = {
  message: PropTypes.string,
};
export default NoData;
