// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

// Layout
import PageWrapper from './components/layout/PageWrapper';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Invoices from './pages/Invoices';
import Subscriptions from './pages/Subscriptions';
import Payments from './pages/Payments';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import Reports from './pages/Reports';
import Users from './pages/Users';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<PageWrapper />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/subscriptions" element={<Subscriptions />} />

              {/* Manager & Admin Routes */}
              <Route element={<RoleRoute roles={['super_admin', 'org_admin', 'billing_manager']} />}>
                <Route path="/customers" element={<Customers />} />
                <Route path="/payments" element={<Payments />} />
                <Route path="/reports" element={<Reports />} />
              </Route>

              {/* Org Admin Routes */}
              <Route element={<RoleRoute roles={['super_admin', 'org_admin']} />}>
                <Route path="/users" element={<Users />} />
              </Route>

              {/* Super Admin Routes */}
              <Route element={<RoleRoute roles={['super_admin']} />}>
                <Route path="/admin" element={<Admin />} />
              </Route>
            </Route>
          </Route>
          
          <Route path="*" element={<div className="flex h-screen items-center justify-center">404 - Page Not Found</div>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
