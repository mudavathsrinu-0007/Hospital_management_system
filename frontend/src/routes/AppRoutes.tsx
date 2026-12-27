import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import PatientLayout from '../layouts/PatientLayout';
import DoctorLayout from '../layouts/DoctorLayout';
import AdminLayout from '../layouts/AdminLayout';

// Public pages
const HomePage = lazy(() => import('../pages/HomePage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const UnauthorizedPage = lazy(() => import('../pages/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

// Patient portal pages
const PatientDashboardPage = lazy(
  () => import('../pages/patient/PatientDashboardPage')
);
const ProfilePage = lazy(() => import('../pages/patient/ProfilePage'));
const AppointmentsPage = lazy(
  () => import('../pages/patient/AppointmentsPage')
);
const PrescriptionsPage = lazy(
  () => import('../pages/patient/PrescriptionsPage')
);
const PaymentsPage = lazy(() => import('../pages/patient/PaymentsPage'));

// Doctor portal pages
const DoctorDashboardPage = lazy(
  () => import('../pages/doctor/DoctorDashboardPage')
);
const SchedulePage = lazy(() => import('../pages/doctor/SchedulePage'));
const DoctorAppointmentsPage = lazy(
  () => import('../pages/doctor/DoctorAppointmentsPage')
);
const LeaveRequestsPage = lazy(
  () => import('../pages/doctor/LeaveRequestsPage')
);
const DoctorPrescriptionsPage = lazy(
  () => import('../pages/doctor/DoctorPrescriptionsPage')
);

// Admin portal pages
const AdminDashboardPage = lazy(
  () => import('../pages/admin/AdminDashboardPage')
);
const DoctorsPage = lazy(() => import('../pages/admin/DoctorsPage'));
const DepartmentsPage = lazy(() => import('../pages/admin/DepartmentsPage'));
const TreatmentsPage = lazy(() => import('../pages/admin/TreatmentsPage'));
const UsersPage = lazy(() => import('../pages/admin/UsersPage'));
const LeaveManagementPage = lazy(
  () => import('../pages/admin/LeaveManagementPage')
);

const AppRoutes = () => {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-500">Loading page...</div>}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authentication required */}
        <Route element={<ProtectedRoute />}>
          {/* Patient portal */}
          <Route element={<RoleBasedRoute allowedRoles={['PATIENT']} />}>
            <Route path="/patient" element={<PatientLayout />}>
              <Route path="dashboard" element={<PatientDashboardPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route path="prescriptions" element={<PrescriptionsPage />} />
              <Route path="payments" element={<PaymentsPage />} />
            </Route>
          </Route>

          {/* Doctor portal */}
          <Route element={<RoleBasedRoute allowedRoles={['DOCTOR']} />}>
            <Route path="/doctor" element={<DoctorLayout />}>
              <Route path="dashboard" element={<DoctorDashboardPage />} />
              <Route path="schedules" element={<SchedulePage />} />
              <Route path="appointments" element={<DoctorAppointmentsPage />} />
              <Route path="leaves" element={<LeaveRequestsPage />} />
              <Route path="prescriptions" element={<DoctorPrescriptionsPage />} />
            </Route>
          </Route>

          {/* Admin portal */}
          <Route element={<RoleBasedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="doctors" element={<DoctorsPage />} />
              <Route path="departments" element={<DepartmentsPage />} />
              <Route path="treatments" element={<TreatmentsPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="leaves" element={<LeaveManagementPage />} />
            </Route>
          </Route>
        </Route>

        {/* Other routes */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
