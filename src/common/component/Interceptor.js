import Axios from "axios";
import { runtimeConfig } from "../../config/runtime-config";
import { getBackendUrl } from "../../util/getBackendUrl";

let showSnackbarFn = null;

// Function to register Snackbar from React
export const registerSnackbar = (fn) => {
  showSnackbarFn = fn;
};

const Interceptor = Axios.create({
  baseURL: `${getBackendUrl("workforce", "tms")}/tms`,
});

Interceptor.interceptors.request.use((req) => {
  const token = window.__JWT_TOKEN__ || sessionStorage.getItem("jwtToken");

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  } else {
  }
  req.withCredentials = true;
  return req;
});
Interceptor.interceptors.response.use(
  (response) => {
    if (response.data?.result !== undefined) {
      return response.data.result;
    }
    return response.data;
  },
  (error) => {
    const statusCode = error.response?.data?.Errors?.[0]?.StatusCode;
    const message = error.response?.data?.Errors?.[0]?.Message;

    if (
      statusCode === 500 &&
      message?.includes("JWT token is invalid or expired")
    ) {
      if (showSnackbarFn) {
        showSnackbarFn("Session expired. Please log in again.", "error");
      }

      return;
    }

    return Promise.reject(error);
  }
);

export default Interceptor;
