import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Components/Sidebar.jsx";
import "./MainLayout.css"

function MainLayout() {
  return (
    <div className="main-layout">
      <Sidebar />
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}

export default MainLayout;