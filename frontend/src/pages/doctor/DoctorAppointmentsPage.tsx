import { useCallback, useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import { appointmentService } from '../../services/appointmentService';
import type { Appointment } from '../../types';
import { formatDate, formatTime } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

const DoctorAppointmentsPage = () => {
  const [date, setDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAppointments = useCallback(async (targetDate: string) => {
    setLoading(true);
    try {
      const data = await appointmentService.getDoctorAppointments(targetDate);
      setAppointments(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load appointments'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAppointments(date);
  }, [date, loadAppointments]);

  const handleComplete = async (id: number) => {
    try {
      await appointmentService.completeAppointment(id);
      toast.success('Appointment marked COMPLETED');
      await loadAppointments(date);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to complete appointment'));
    }
  };

  const handleNoShow = async (id: number) => {
    try {
      await appointmentService.markNoShow(id);
      toast.success('Appointment marked NO_SHOW');
      await loadAppointments(date);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update appointment'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
          <CalendarDays className="h-5 w-5 text-[#2546c4]" />
          <h1>Doctor Appointments</h1>
        </div>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
        />
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Appointments for {formatDate(date)}
        </h2>

        {loading ? (
          <Loader message="Loading appointments..." />
        ) : appointments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No appointments scheduled for this date.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">ID</th>
                  <th className="pb-3">Patient</th>
                  <th className="pb-3">Time</th>
                  <th className="pb-3">Reason</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appt) => (
                  <tr key={appt.id}>
                    <td className="py-3 text-slate-500">#{appt.id}</td>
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
                    <td className="py-3 text-right">
                      {appt.status === 'BOOKED' && (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleComplete(appt.id)}
                            className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNoShow(appt.id)}
                            className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                          >
                            No Show
                          </button>
                        </div>
                      )}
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

export default DoctorAppointmentsPage;
