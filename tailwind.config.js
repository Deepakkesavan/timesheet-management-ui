/** @type {import('tailwindcss').Config} */
module.exports = {
  prefix: "tms-",
  important: "#tms-root",
  corePlugins: {
    preflight: false, // Prevent CSS reset from bleeding to other apps
  },
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./public/index.html",
    "./node_modules/daisyui/dist/**/*.js",
  ],
  safelist: [
    "tms-btn",
    "tms-btn-primary",
    "tms-bg-primary",
    "tms-text-primary-content",
    "tms-dropdown",
    "tms-card",
    "tms-bg-base-100",
    "tms-hover:btn-outline",
    "tms-hover:text-white",
    "tms-hover:bg-primary-content/30",
    // Add any other DaisyUI classes you use
  ],
  plugins: [require("daisyui")],
};
