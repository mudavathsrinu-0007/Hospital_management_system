import { useCallback, useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import { appointmentService } from '../../services/appointmentService';
import { departmentService } from '../../services/departmentService';
import { doctorService } from '../../services/doctorService';
import type {
  Appointment,
  AppointmentSlot,
  Department,
  Doctor,
} from '../../types';
import { formatDate, formatTime } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

const AppointmentsPage = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);

  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [reason, setReason] = useState('');
  const [rescheduleTargetId, setRescheduleTargetId] = useState<number | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const loadInitial = useCallback(async () => {
    try {
      const [deptList, docList, apptList] = await Promise.all([
        departmentService.getAllDepartments(),
        doctorService.getAllDoctors(),
        appointmentService.getMyAppointments(),
      ]);
      setDepartments(deptList);
      setDoctors(docList);
      setAppointments(apptList);
      if (docList.length > 0 && !selectedDoctorId) {
        setSelectedDoctorId(String(docList[0].id));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load appointments data'));
    } finally {
      setLoading(false);
    }
  }, [selectedDoctorId]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const filteredDoctors = selectedDeptId
    ? doctors.filter((d) => d.departmentId === Number(selectedDeptId))
    : doctors;

  const handleLoadSlots = async () => {
    if (!selectedDoctorId || !selectedDate) {
      toast.error('Please select a doctor and date');
      return;
    }
    setSlotsLoading(true);
    try {
      const data = await appointmentService.getAvailableSlots(
        Number(selectedDoctorId),
        selectedDate
      );
      setSlots(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load available slots'));
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBookSlot = async (slotId: number) => {
    try {
      if (rescheduleTargetId !== null) {
        await appointmentService.rescheduleAppointment(
          rescheduleTargetId,
          slotId
        );
        toast.success('Appointment rescheduled');
        setRescheduleTargetId(null);
      } else {
        await appointmentService.bookAppointment({ slotId, reason });
        toast.success('Appointment booked successfully');
        setReason('');
      }
      setSlots([]);
      const updated = await appointmentService.getMyAppointments();
      setAppointments(updated);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Operation failed'));
    }
  };

  const handleCancel = async (appointmentId: number) => {
    try {
      await appointmentService.cancelAppointment(appointmentId);
      toast.success('Appointment cancelled');
      const updated = await appointmentService.getMyAppointments();
      setAppointments(updated);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to cancel appointment'));
    }
  };

  if (loading) {
    return <Loader message="Loading appointments..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <CalendarDays className="h-5 w-5 text-[#2546c4]" />
        <h1>Appointments</h1>
      </div>

      {/* Book or Reschedule Card */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            {rescheduleTargetId !== null
              ? `Reschedule Appointment #${rescheduleTargetId}`
              : 'Book New Appointment'}
          </h2>
          {rescheduleTargetId !== null && (
            <button
              type="button"
              onClick={() => setRescheduleTargetId(null)}
              className="text-xs font-medium text-rose-600 hover:underline"
            >
              Cancel Reschedule
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Department
            </label>
            <select
              value={selectedDeptId}
              onChange={(e) => {
                const deptId = e.target.value;
                setSelectedDeptId(deptId);
                setSlots([]);
                const matching = deptId
                  ? doctors.filter((d) => d.departmentId === Number(deptId))
                  : doctors;
                setSelectedDoctorId(matching.length > 0 ? String(matching[0].id) : '');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Doctor
            </label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            >
              <option value="">Select Doctor</option>
              {filteredDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.fullName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleLoadSlots}
              disabled={slotsLoading}
              className="w-full rounded-lg bg-[#2546c4] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8] disabled:opacity-50"
            >
              {slotsLoading ? 'Checking...' : 'Find Available Slots'}
            </button>
          </div>
        </div>

        {rescheduleTargetId === null && (
          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Reason for Visit (Optional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Routine checkup, follow-up"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            />
          </div>
        )}

        {slots.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-medium text-slate-600">
              Available Slots for {formatDate(selectedDate)}:
            </p>
            <div className="flex flex-wrap gap-2.5">
              {slots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => handleBookSlot(slot.id)}
                  className="rounded-lg border border-[#2546c4]/30 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#2546c4] transition hover:bg-[#2546c4] hover:text-white"
                >
                  {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Appointments History Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          My Appointments
        </h2>

        {appointments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No appointments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Doctor</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Time</th>
                  <th className="pb-3">Reason</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appt) => (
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
                            onClick={() => {
                              setRescheduleTargetId(appt.id);
                              setSelectedDoctorId(String(appt.doctorId));
                            }}
                            className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-[#2546c4] hover:bg-blue-100"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancel(appt.id)}
                            className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                          >
                            Cancel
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

export default AppointmentsPage;
