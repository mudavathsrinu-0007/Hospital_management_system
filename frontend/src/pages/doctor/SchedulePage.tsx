import { useCallback, useEffect, useState } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../hooks/useAuth';
import { doctorScheduleService } from '../../services/doctorScheduleService';
import { doctorService } from '../../services/doctorService';
import type { Doctor, DoctorSchedule } from '../../types';
import { formatTime } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

const DAYS = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

const SchedulePage = () => {
  const { user } = useAuth();
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [dayOfWeek, setDayOfWeek] = useState('MONDAY');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [slotDurationMinutes, setSlotDurationMinutes] = useState(30);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [slotStartDate, setSlotStartDate] = useState(tomorrow);
  const [slotEndDate, setSlotEndDate] = useState(tomorrow);
  const [loading, setLoading] = useState(true);

  const loadSchedules = useCallback(async (docId: number) => {
    const data = await doctorScheduleService.getMySchedules(docId);
    setSchedules(data);
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const docs: Doctor[] = await doctorService.getAllDoctors();
        const mine = docs.find((d) => d.userId === user?.id);
        if (mine) {
          setDoctorId(mine.id);
          await loadSchedules(mine.id);
        }
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load schedules'));
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, [user?.id, loadSchedules]);

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await doctorScheduleService.createSchedule({
        doctorId: doctorId ?? 1,
        dayOfWeek,
        startTime: `${startTime}:00`,
        endTime: `${endTime}:00`,
        slotDurationMinutes: Number(slotDurationMinutes),
      });
      toast.success('Weekly schedule added');
      if (doctorId) await loadSchedules(doctorId);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create schedule'));
    }
  };

  const handleGenerateSlots = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await doctorScheduleService.generateSlots(
        slotStartDate,
        slotEndDate
      );
      toast.success(`Generated ${created.length} appointment slots`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to generate slots'));
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    try {
      await doctorScheduleService.deleteSchedule(id);
      toast.success('Schedule deactivated');
      if (doctorId) await loadSchedules(doctorId);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to remove schedule'));
    }
  };

  if (loading) {
    return <Loader message="Loading schedules..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <Clock className="h-5 w-5 text-[#2546c4]" />
        <h1>My Schedule &amp; Slot Generation</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add Weekly Schedule */}
        <form
          onSubmit={handleCreateSchedule}
          className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
        >
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Add Weekly Working Hours
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Day of Week
              </label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              >
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Slot Duration (mins)
              </label>
              <input
                type="number"
                min={5}
                max={240}
                value={slotDurationMinutes}
                onChange={(e) => setSlotDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-5 rounded-lg bg-[#2546c4] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8]"
          >
            Save Schedule
          </button>
        </form>

        {/* Generate Dated Slots */}
        <form
          onSubmit={handleGenerateSlots}
          className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
        >
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Generate Appointment Slots
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Start Date
              </label>
              <input
                type="date"
                value={slotStartDate}
                onChange={(e) => setSlotStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                End Date
              </label>
              <input
                type="date"
                value={slotEndDate}
                onChange={(e) => setSlotEndDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              />
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Slots are generated automatically from your active weekly schedules
            above (duplicates are skipped).
          </p>

          <button
            type="submit"
            className="mt-5 rounded-lg bg-[#2546c4] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8]"
          >
            Generate Slots
          </button>
        </form>
      </div>

      {/* Active Schedules Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Active Weekly Schedules
        </h2>

        {schedules.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No schedules configured yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Day</th>
                  <th className="pb-3">Working Hours</th>
                  <th className="pb-3">Slot Duration</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.map((sch) => (
                  <tr key={sch.id}>
                    <td className="py-3 font-medium text-slate-800">
                      {sch.dayOfWeek}
                    </td>
                    <td className="py-3 text-slate-600">
                      {formatTime(sch.startTime)} – {formatTime(sch.endTime)}
                    </td>
                    <td className="py-3 text-slate-600">
                      {sch.slotDurationMinutes} mins
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteSchedule(sch.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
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

export default SchedulePage;
