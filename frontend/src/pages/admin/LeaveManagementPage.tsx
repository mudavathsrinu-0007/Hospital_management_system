import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { PlaneTakeoff } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import type { AdminOutletContext } from '../../layouts/AdminLayout';
import { adminService } from '../../services/adminService';
import { formatDate } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

interface PendingLeave {
  id: number;
  doctorName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

const LeaveManagementPage = () => {
  const outletContext = useOutletContext<AdminOutletContext | undefined>();
  const searchQuery = outletContext?.searchQuery?.trim().toLowerCase() ?? '';
  const [leaves, setLeaves] = useState<PendingLeave[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPending = useCallback(async () => {
    try {
      const data = await adminService.getPendingLeaves();
      setLeaves(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load pending leaves'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPending();
  }, [loadPending]);

  const handleReview = async (
    id: number,
    status: 'APPROVED' | 'REJECTED'
  ) => {
    try {
      await adminService.reviewLeave(id, { status });
      toast.success(`Leave request ${status.toLowerCase()}`);
      await loadPending();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to review leave request'));
    }
  };

  const filteredLeaves = useMemo(() => {
    if (!searchQuery) return leaves;
    return leaves.filter(
      (l) =>
        l.doctorName.toLowerCase().includes(searchQuery) ||
        l.reason.toLowerCase().includes(searchQuery) ||
        l.status.toLowerCase().includes(searchQuery)
    );
  }, [leaves, searchQuery]);

  if (loading) {
    return <Loader message="Loading pending leave requests..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <PlaneTakeoff className="h-5 w-5 text-[#2546c4]" />
        <h1>Leave Management</h1>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Pending Leave Requests
        </h2>

        {filteredLeaves.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {searchQuery
              ? 'No matching pending leave requests.'
              : 'No pending leave requests.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Doctor</th>
                  <th className="pb-3">Dates</th>
                  <th className="pb-3">Reason</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeaves.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 font-medium text-slate-800">
                      {l.doctorName}
                    </td>
                    <td className="py-3 text-slate-600">
                      {formatDate(l.startDate)} – {formatDate(l.endDate)}
                    </td>
                    <td className="py-3 text-slate-600">{l.reason}</td>
                    <td className="py-3">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleReview(l.id, 'APPROVED')}
                          className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReview(l.id, 'REJECTED')}
                          className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      </div>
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

export default LeaveManagementPage;
