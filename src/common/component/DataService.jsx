import axios from "axios";
import { useEffect } from "react";
import Interceptor from "./Interceptor";
import PropTypes from "prop-types";

const DataService = ({
  enable,
  url,
  method,
  onSuccess,
  onError,
  parameter,
}) => {
  useEffect(() => {
    if (!enable) {
      return;
    }

    const source = axios.CancelToken.source();

    const fetchData = async () => {
      try {
        let response;
        const upper = method?.toUpperCase();

        switch (upper) {
          case "GET":
            response = await Interceptor.get(url, {
              params: parameter,
              cancelToken: source.token,
            });
            break;

          case "DELETE":
            response = await Interceptor.delete(url, {
              data: parameter,
              cancelToken: source.token,
            });
            break;

          default:
            response = await Interceptor({
              url,
              method: upper,
              data: parameter,
              cancelToken: source.token,
            });
            break;
        }

        if (onSuccess) onSuccess(response);
      } catch (error) {
        console.log(error);
        if (!axios.isCancel(error) && onError) {
          let errorMessage = "Something went wrong";

          if (error.response?.data?.Errors?.length > 0) {
            errorMessage = error.response.data.Errors[0].Message;
          }

          onError(errorMessage);
        }
      }
    };

    fetchData();

    return () => {
      source.cancel("Component unmounted, request canceled");
    };
  }, [enable, url, method, JSON.stringify(parameter)]);

  return null;
};

DataService.propTypes = {
  enable: PropTypes.bool,
  url: PropTypes.string,
  method: PropTypes.string,
  parameter: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  onSuccess: PropTypes.func,
  onError: PropTypes.func,
};

export default DataService;
