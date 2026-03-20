import { Link, useLocation, Outlet } from "react-router-dom";
import PropTypes from "prop-types";

function Tabs(props) {
  const { tabList } = props;
  const location = useLocation();

  return (
    <div>
      <div role="tablist" className="tabs tabs-lift p-4">
        {tabList.map((tab) => (
          <Link
            key={tab.path}
            to={tab.path}
            role="tab"
            className={`tab ${
              location.pathname.includes(tab.path) ? "tab-active" : ""
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      <div className="mt-5 h-full">
        <Outlet />
      </div>
    </div>
  );
}
Tabs.propTypes = {
  tabList: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      path: PropTypes.string,
    })
  ),
};
export default Tabs;
