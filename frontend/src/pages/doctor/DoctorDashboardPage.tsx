import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  LayoutGrid,
  PlaneTakeoff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { appointmentService } from '../../services/appointmentService';
import { leaveService } from '../../services/leaveService';
import type { Appointment } from '../../types';
import { formatDate, formatTime } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

interface LeaveRecord {
  id: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

const DoctorDashboardPage = () => {
  const today = new Date().toISOString().split('T')[0];
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [appts, leaveList] = await Promise.all([
          appointmentService.getDoctorAppointments(today),
          leaveService.getMyLeaves(),
        ]);
        setAppointments(appts);
        setLeaves(leaveList);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load doctor dashboard'));
      } finally {
        setLoading(false);
      }
    };
    void loadDashboard();
  }, [today]);

  if (loading) {
    return <Loader message="Loading dashboard..." />;
  }

  const bookedCount = appointments.filter((a) => a.status === 'BOOKED').length;
  const completedCount = appointments.filter(
    (a) => a.status === 'COMPLETED'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <LayoutGrid className="h-5 w-5 text-[#2546c4]" />
          <h1>Doctor Dashboard</h1>
        </div>
        <Link
          to="/doctor/schedules"
          className="rounded-lg bg-[#2546c4] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8]"
        >
          Manage Schedule
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Appointments"
          value={appointments.length}
          subtitle={formatDate(today)}
          icon={CalendarDays}
        />
        <StatCard
          title="Pending Visits"
          value={bookedCount}
          subtitle="Booked for today"
          icon={Clock}
        />
        <StatCard
          title="Completed"
          value={completedCount}
          subtitle="Consultations done today"
          icon={CheckCircle2}
        />
        <StatCard
          title="Leave Requests"
          value={leaves.length}
          subtitle="Submitted requests"
          icon={PlaneTakeoff}
        />
      </div>

      {/* Today's Appointments Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Today&apos;s Schedule ({formatDate(today)})
          </h2>
          <Link
            to="/doctor/appointments"
            className="text-xs font-medium text-[#2546c4] hover:underline"
          >
            Manage appointments
          </Link>
        </div>

        {appointments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No appointments scheduled for today.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Patient</th>
                  <th className="pb-3">Time</th>
                  <th className="pb-3">Reason</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appt) => (
                  <tr key={appt.id}>
                    <td className="py-3 font-medium text-slate-800">
                      {appt.patientName}
                    </td>
                    <td className="py-3 text-slate-600">
                      {formatTime(appt.startTime)} – {formatTime(appt.endTime)}
                    </td>
                    <td className="py-3 text-slate-600">
                      {appt.reason || '-'}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboardPage;
