// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\routes\RoleRoute.jsx
import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const RoleRoute = ({ roles }) => {
  const { hasRole, loading } = useContext(AuthContext);

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return hasRole(roles) ? <Outlet /> : <Navigate to="/dashboard" />;
};

export default RoleRoute;
