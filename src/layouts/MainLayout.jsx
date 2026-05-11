import React from 'react';
import { Outlet } from 'react-router-dom';
import TokenVerifier from '../components/TokenVerifier';
import SessionManager from '../components/SessionManager';
import './MainLayout.css';

const MainLayout = () => {
  return (
    <div className="main-layout">
      <TokenVerifier />
      <SessionManager />
      <Outlet />
    </div>
  );
};

export default MainLayout;
