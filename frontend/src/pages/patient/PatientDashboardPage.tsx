import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  FileText,
  LayoutGrid,
  Stethoscope,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { appointmentService } from '../../services/appointmentService';
import { doctorService } from '../../services/doctorService';
import { prescriptionService } from '../../services/prescriptionService';
import type { Appointment, Doctor, Prescription } from '../../types';
import { formatDate, formatTime } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

const PatientDashboardPage = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [appts, rxList, docList] = await Promise.all([
          appointmentService.getMyAppointments(),
          prescriptionService.getMyPrescriptions(),
          doctorService.getAllDoctors(),
        ]);
        setAppointments(appts);
        setPrescriptions(rxList);
        setDoctors(docList);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load patient dashboard'));
      } finally {
        setLoading(false);
      }
    };
    void loadDashboard();
  }, []);

  if (loading) {
    return <Loader message="Loading dashboard..." />;
  }

  const upcomingCount = appointments.filter(
    (appt) => appt.status === 'BOOKED'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <LayoutGrid className="h-5 w-5 text-[#2546c4]" />
          <h1>Patient Dashboard</h1>
        </div>
        <Link
          to="/patient/appointments"
          className="rounded-lg bg-[#2546c4] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8]"
        >
          Book Appointment
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="My Appointments"
          value={appointments.length}
          subtitle="Total consultations"
          icon={CalendarDays}
        />
        <StatCard
          title="Upcoming"
          value={upcomingCount}
          subtitle="Booked appointments"
          icon={Clock}
        />
        <StatCard
          title="Prescriptions"
          value={prescriptions.length}
          subtitle="Issued medical records"
          icon={FileText}
        />
        <StatCard
          title="Doctors Available"
          value={doctors.length}
          subtitle="Active specialists"
          icon={Stethoscope}
        />
      </div>

      {/* Recent Appointments Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Appointments
          </h2>
          <Link
            to="/patient/appointments"
            className="text-xs font-medium text-[#2546c4] hover:underline"
          >
            View all
          </Link>
        </div>

        {appointments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No appointments booked yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Doctor</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Time</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.slice(0, 6).map((appt) => (
                  <tr key={appt.id}>
                    <td className="py-3 font-medium text-slate-800">
                      {appt.doctorName}
                    </td>
                    <td className="py-3 text-slate-600">
                      {formatDate(appt.appointmentDate)}
                    </td>
                    <td className="py-3 text-slate-600">
                      {formatTime(appt.startTime)} – {formatTime(appt.endTime)}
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

export default PatientDashboardPage;
