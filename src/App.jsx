import React from 'react';
import { BrowserRouter, Route, Routes, Navigate, Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import Mainsection from './Components/Mainsection';
import AdminLogin from './Components/Admin/AdminLogin';
import AdminLayout from './Components/Admin/AdminLayout';
import AdminDashboard from './Components/Admin/AdminDashboard';
import CreateMetal from './Components/Admin/CreateMetal';
import MetalsList from './Components/Admin/MetalsList';
import OwnersList from './Components/Admin/OwnersList';
import DealersList from './Components/Admin/DealersList';
import CertificatePage from './Components/CertificatePage';
import VerifyDetails from './Components/VerifyDetails';
import ResetPassword from './Components/ResetPassword';
import DealersPage from './Components/DealersPage';
import ProtectedRoute from './ProtectedRoute';

const App = () => {
  return (
    <div>
      <ToastContainer
        position="top-center"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Mainsection />} />
          <Route path="/verify/:serialNumber" element={<VerifyDetails />} />
          <Route path="/dealers" element={<DealersPage />} />
          <Route path="/certificate/:metalId" element={<CertificatePage />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/admin" element={<Outlet />}>
            <Route index element={<AdminLogin />} />
            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="create" element={<CreateMetal />} />
              <Route path="metals" element={<MetalsList />} />
              <Route path="owners" element={<OwnersList />} />
              <Route path="dealers" element={<DealersList />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
};

export default App;
