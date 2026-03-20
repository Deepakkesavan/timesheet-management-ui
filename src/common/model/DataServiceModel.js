import PropTypes from "prop-types";

const IDataServiceModel = {
  enable: PropTypes.bool.isRequired,
  url: PropTypes.string.isRequired,
  parameter: PropTypes.object,
  onSuccess: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default IDataServiceModel;
