import { useCallback, useEffect, useState } from 'react';
import { PlaneTakeoff } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import { leaveService } from '../../services/leaveService';
import { formatDate } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

interface LeaveRecord {
  id: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

const LeaveRequestsPage = () => {
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadLeaves = useCallback(async () => {
    try {
      const data = await leaveService.getMyLeaves();
      setLeaves(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load leave requests'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaves();
  }, [loadLeaves]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await leaveService.applyLeave({ startDate, endDate, reason });
      toast.success('Leave request submitted');
      setStartDate('');
      setEndDate('');
      setReason('');
      await loadLeaves();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to submit leave request'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader message="Loading leave requests..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <PlaneTakeoff className="h-5 w-5 text-[#2546c4]" />
        <h1>Leave Requests</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
      >
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Submit New Leave Request
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Start Date
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              End Date
            </label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Reason
            </label>
            <input
              type="text"
              required
              placeholder="Medical conference, personal, etc."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 rounded-lg bg-[#2546c4] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8] disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Leave Request'}
        </button>
      </form>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          My Leave History
        </h2>

        {leaves.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No leave requests submitted.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Start Date</th>
                  <th className="pb-3">End Date</th>
                  <th className="pb-3">Reason</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 text-slate-700">
                      {formatDate(l.startDate)}
                    </td>
                    <td className="py-3 text-slate-700">
                      {formatDate(l.endDate)}
                    </td>
                    <td className="py-3 text-slate-600">{l.reason}</td>
                    <td className="py-3">
                      <StatusBadge status={l.status} />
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

export default LeaveRequestsPage;
