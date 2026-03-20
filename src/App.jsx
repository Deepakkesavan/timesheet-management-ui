// import './App.css'
import { useEffect, useState } from "react";
import AppRoutes from "./AppRoutes";
import Snackbar from "./common/component/Snackbar";
import { registerSnackbar } from "./common/component/Interceptor";

function App() {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success",
    position: "top-right",
  });

  // global snackbar trigger function
  const showSnackbar = (message, type = "success", position = "top-right") => {
    setSnackbar({ open: true, message, type, position });
  };

  // Register snackbar globally for use in Interceptor
  useEffect(() => {
    registerSnackbar(showSnackbar);
  }, []);

  return (
    <div id="tms-root">
      <AppRoutes />
      <Snackbar
        message={snackbar.message}
        type={snackbar.type}
        open={snackbar.open}
        setOpen={(open) => setSnackbar({ ...snackbar, open })}
        position={snackbar.position}
        duration={3000}
      />
    </div>
  );
}

export default App; // default export
