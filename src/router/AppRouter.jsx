import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Processing from '../pages/Processing';
import Admin from '../pages/Admin';
import AdminClients from '../pages/Admin/Clients';
import AdminWorkers from '../pages/Admin/Workers';
import AdminRequests from '../pages/Admin/Requests';
import AdminAdministrators from '../pages/Admin/Administrators';
import AdminCategories from '../pages/Admin/Categories';
import AddAdministrator from '../pages/Admin/AddAdministrator';
import Client from '../pages/Client';
import CreateRequest from '../pages/Client/CreateRequest';
import MyRequests from '../pages/Client/MyRequests';
import Worker from '../pages/Worker';
import WorkerBalance from '../pages/Worker/Balance';
import WorkerRequests from '../pages/Worker/Requests';
import AssignedRequests from '../pages/Worker/AssignedRequests';
import PaymentSuccess from '../pages/Worker/PaymentSuccess';
import PaymentFailure from '../pages/Worker/PaymentFailure';
import PaymentPending from '../pages/Worker/PaymentPending';
import NotFound from '../pages/NotFound';
import AccessDenied from '../pages/AccessDenied';
import ProtectedRoute from '../components/ProtectedRoute';

const AppRouter = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/superadmin/add-administrator" element={<AddAdministrator />} />
          <Route path="/processing" element={<Processing />} />
          {/* Superadministrador routes */}
          <Route path="/superadmin" element={
            <ProtectedRoute requiredRole="superadmin">
              <Admin />
            </ProtectedRoute>
          } />
          <Route path="/superadmin/clients" element={
            <ProtectedRoute requiredRole="superadmin">
              <AdminClients />
            </ProtectedRoute>
          } />
          <Route path="/superadmin/workers" element={
            <ProtectedRoute requiredRole="superadmin">
              <AdminWorkers />
            </ProtectedRoute>
          } />
          <Route path="/superadmin/requests" element={
            <ProtectedRoute requiredRole="superadmin">
              <AdminRequests />
            </ProtectedRoute>
          } />
          <Route path="/superadmin/administrators" element={
            <ProtectedRoute requiredRole="superadmin">
              <AdminAdministrators />
            </ProtectedRoute>
          } />
          <Route path="/superadmin/categories" element={
            <ProtectedRoute requiredRole="superadmin">
              <AdminCategories />
            </ProtectedRoute>
          } />
          
          {/* Admin routes (for regular admins) */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <Admin />
            </ProtectedRoute>
          } />
          <Route path="/admin/clients" element={
            <ProtectedRoute requiredRole="admin">
              <AdminClients />
            </ProtectedRoute>
          } />
          <Route path="/admin/workers" element={
            <ProtectedRoute requiredRole="admin">
              <AdminWorkers />
            </ProtectedRoute>
          } />
          <Route path="/admin/requests" element={
            <ProtectedRoute requiredRole="admin">
              <AdminRequests />
            </ProtectedRoute>
          } />
          <Route path="/admin/categories" element={
            <ProtectedRoute requiredRole="admin">
              <AdminCategories />
            </ProtectedRoute>
          } />
          
          {/* Client routes */}
          <Route path="/client" element={
            <ProtectedRoute requiredRole="client">
              <Client />
            </ProtectedRoute>
          } />
          <Route path="/client/create-request" element={
            <ProtectedRoute requiredRole="client">
              <CreateRequest />
            </ProtectedRoute>
          } />
          <Route path="/client/requests" element={
            <ProtectedRoute requiredRole="client">
              <MyRequests />
            </ProtectedRoute>
          } />
          
          {/* Worker routes */}
          <Route path="/worker" element={
            <ProtectedRoute requiredRole="worker">
              <Worker />
            </ProtectedRoute>
          } />
          <Route path="/worker/balance" element={
            <ProtectedRoute requiredRole="worker">
              <WorkerBalance />
            </ProtectedRoute>
          } />
          <Route path="/worker/success" element={
            <ProtectedRoute requiredRole="worker">
              <PaymentSuccess />
            </ProtectedRoute>
          } />
          <Route path="/worker/failure" element={
            <ProtectedRoute requiredRole="worker">
              <PaymentFailure />
            </ProtectedRoute>
          } />
          <Route path="/worker/pending" element={
            <ProtectedRoute requiredRole="worker">
              <PaymentPending />
            </ProtectedRoute>
          } />
          <Route path="/worker/requests" element={
            <ProtectedRoute requiredRole="worker">
              <WorkerRequests />
            </ProtectedRoute>
          } />
          <Route path="/worker/assigned-requests" element={
            <ProtectedRoute requiredRole="worker">
              <AssignedRequests />
            </ProtectedRoute>
          } />
          <Route path="/worker/calendar" element={
            <ProtectedRoute requiredRole="worker">
              <Worker />
            </ProtectedRoute>
          } />
          <Route path="/worker/history" element={
            <ProtectedRoute requiredRole="worker">
              <Worker />
            </ProtectedRoute>
          } />
          <Route path="/worker/task/:id" element={
            <ProtectedRoute requiredRole="worker">
              <Worker />
            </ProtectedRoute>
          } />
          
          {/* Aquí puedes agregar más rutas en el futuro */}
          {/* <Route path="/about" element={<About />} /> */}
          {/* <Route path="/contact" element={<Contact />} /> */}
          
          {/* Ruta 404 - debe ser la última */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default AppRouter;
