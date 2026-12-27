import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  LayoutGrid,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { adminService } from '../../services/adminService';
import { doctorService } from '../../services/doctorService';
import { departmentService } from '../../services/departmentService';
import type { Department, Doctor } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { formatDate } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

interface DashboardStats {
  totalUsers: number;
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
}

interface PendingLeave {
  id: number;
  doctorName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

const AdminDashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<PendingLeave[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [dashData, doctorList, deptList, leaveList] = await Promise.all([
          adminService.getDashboard(),
          doctorService.getAllDoctors(),
          departmentService.getAllDepartments(),
          adminService.getPendingLeaves(),
        ]);
        setStats(dashData);
        setDoctors(doctorList);
        setDepartments(deptList);
        setPendingLeaves(leaveList);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load admin dashboard'));
      } finally {
        setLoading(false);
      }
    };
    void loadDashboard();
  }, []);

  if (loading) {
    return <Loader message="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <LayoutGrid className="h-5 w-5 text-[#2546c4]" />
          <h1>Dashboard Overview</h1>
        </div>
        <Link
          to="/admin/doctors"
          className="rounded-lg bg-[#2546c4] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8]"
        >
          Manage Doctors
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={stats?.totalPatients ?? 0}
          subtitle="Registered patient profiles"
          icon={UserCheck}
        />
        <StatCard
          title="Total Doctors"
          value={stats?.totalDoctors ?? 0}
          subtitle={`${doctors.length} active on portal`}
          icon={Stethoscope}
        />
        <StatCard
          title="Appointments"
          value={stats?.totalAppointments ?? 0}
          subtitle="Total hospital bookings"
          icon={CalendarDays}
        />
        <StatCard
          title="Total Users"
          value={stats?.totalUsers ?? 0}
          subtitle={`${departments.length} active departments`}
          icon={Users}
        />
      </div>

      {/* Bottom Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Doctors Table */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Active Doctors
            </h2>
            <Link
              to="/admin/doctors"
              className="text-xs font-medium text-[#2546c4] hover:underline"
            >
              View all
            </Link>
          </div>

          {doctors.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No active doctors found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="pb-3">Doctor</th>
                    <th className="pb-3">Department</th>
                    <th className="pb-3">Fee</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {doctors.slice(0, 5).map((doc) => (
                    <tr key={doc.id}>
                      <td className="py-3 font-medium text-slate-800">
                        {doc.fullName}
                      </td>
                      <td className="py-3 text-slate-600">
                        {doc.departmentName}
                      </td>
                      <td className="py-3 text-slate-700">
                        {formatCurrency(doc.consultationFee)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status="ACTIVE" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pending Leave Requests */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Pending Leave Requests
            </h2>
            <Link
              to="/admin/leaves"
              className="text-xs font-medium text-[#2546c4] hover:underline"
            >
              Review leaves
            </Link>
          </div>

          {pendingLeaves.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No pending leave requests.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="pb-3">Doctor</th>
                    <th className="pb-3">Dates</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingLeaves.slice(0, 5).map((leave) => (
                    <tr key={leave.id}>
                      <td className="py-3 font-medium text-slate-800">
                        {leave.doctorName}
                      </td>
                      <td className="py-3 text-slate-600">
                        {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={leave.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
