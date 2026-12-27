import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/common/StatusBadge';
import type { AdminOutletContext } from '../../layouts/AdminLayout';
import { adminService } from '../../services/adminService';
import { doctorService } from '../../services/doctorService';
import type { Doctor } from '../../types';
import { getErrorMessage } from '../../utils/getErrorMessage';

const UsersPage = () => {
  const outletContext = useOutletContext<AdminOutletContext | undefined>();
  const searchQuery = outletContext?.searchQuery?.trim().toLowerCase() ?? '';
  const [userId, setUserId] = useState('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [updating, setUpdating] = useState(false);

  const filteredDoctors = useMemo(() => {
    if (!searchQuery) return doctors;
    return doctors.filter(
      (doc) =>
        doc.fullName.toLowerCase().includes(searchQuery) ||
        doc.email.toLowerCase().includes(searchQuery) ||
        String(doc.userId).includes(searchQuery)
    );
  }, [doctors, searchQuery]);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const data = await doctorService.getAllDoctors();
        setDoctors(data);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load doctor accounts'));
      }
    };
    void loadDoctors();
  }, []);

  const handleSetStatus = async (targetUserId: number, active: boolean) => {
    setUpdating(true);
    try {
      const updated = await adminService.setUserStatus(targetUserId, active);
      toast.success(
        `User ${updated.email} ${active ? 'enabled' : 'disabled'}`
      );
      const docList = await doctorService.getAllDoctors();
      setDoctors(docList);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update user status'));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <UserCog className="h-5 w-5 text-[#2546c4]" />
        <h1>Manage Users</h1>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Enable or Disable User by ID
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min={1}
            placeholder="User ID (e.g., 3)"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-56 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <button
            type="button"
            disabled={updating || !userId}
            onClick={() => handleSetStatus(Number(userId), true)}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            Enable User
          </button>
          <button
            type="button"
            disabled={updating || !userId}
            onClick={() => handleSetStatus(Number(userId), false)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
          >
            Disable User
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Doctor User Accounts
        </h2>

        {filteredDoctors.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {searchQuery
              ? 'No matching doctor user accounts found.'
              : 'No active doctor user accounts found.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">User ID</th>
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDoctors.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-3 text-slate-500">#{doc.userId}</td>
                    <td className="py-3 font-medium text-slate-800">
                      {doc.fullName}
                    </td>
                    <td className="py-3 text-slate-600">{doc.email}</td>
                    <td className="py-3">
                      <StatusBadge status="ACTIVE" />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleSetStatus(doc.userId, false)}
                        className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Disable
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

export default UsersPage;
