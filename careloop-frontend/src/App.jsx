import React from "react";
import { RouterProvider } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import router from "./router";
import ErrorBoundary from "./components/ErrorBoundary";
import { HealthDataProvider } from "./context/HealthDataContext";
import "./App.css";

function App() {
  return (
    <ErrorBoundary>
      <HealthDataProvider>
        <RouterProvider router={router} />
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </HealthDataProvider>
    </ErrorBoundary>
  );
}

export default App;
