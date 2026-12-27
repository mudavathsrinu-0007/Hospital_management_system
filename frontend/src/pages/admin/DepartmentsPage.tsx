import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Building2, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import type { AdminOutletContext } from '../../layouts/AdminLayout';
import { adminService } from '../../services/adminService';
import { departmentService } from '../../services/departmentService';
import type { Department } from '../../types';
import { getErrorMessage } from '../../utils/getErrorMessage';

const DepartmentsPage = () => {
  const outletContext = useOutletContext<AdminOutletContext | undefined>();
  const searchQuery = outletContext?.searchQuery?.trim().toLowerCase() ?? '';
  const [departments, setDepartments] = useState<Department[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDepartments = useCallback(async () => {
    try {
      const data = await departmentService.getAllDepartments();
      setDepartments(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load departments'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId !== null) {
        await adminService.updateDepartment(editingId, { name, description });
        toast.success('Department updated');
        setEditingId(null);
      } else {
        await adminService.createDepartment({ name, description });
        toast.success('Department created');
      }
      setName('');
      setDescription('');
      await loadDepartments();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Operation failed'));
    }
  };

  const handleDeactivate = async (id: number) => {
    try {
      await adminService.deactivateDepartment(id);
      toast.success('Department deactivated');
      await loadDepartments();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to deactivate department'));
    }
  };

  const filteredDepartments = useMemo(() => {
    if (!searchQuery) return departments;
    return departments.filter(
      (dept) =>
        dept.name.toLowerCase().includes(searchQuery) ||
        (dept.description ?? '').toLowerCase().includes(searchQuery)
    );
  }, [departments, searchQuery]);

  if (loading) {
    return <Loader message="Loading departments..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <Building2 className="h-5 w-5 text-[#2546c4]" />
        <h1>Manage Departments</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            {editingId !== null ? 'Update Department' : 'Create Department'}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDescription('');
              }}
              className="text-xs font-medium text-rose-600 hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Department Name*"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
        </div>

        <button
          type="submit"
          className="mt-4 rounded-lg bg-[#2546c4] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8]"
        >
          {editingId !== null ? 'Update Department' : 'Add Department'}
        </button>
      </form>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Active Departments
        </h2>

        {filteredDepartments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {searchQuery
              ? 'No matching departments found.'
              : 'No departments found.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Description</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDepartments.map((dept) => (
                  <tr key={dept.id}>
                    <td className="py-3 font-medium text-slate-800">
                      {dept.name}
                    </td>
                    <td className="py-3 text-slate-600">
                      {dept.description || '-'}
                    </td>
                    <td className="py-3">
                      <StatusBadge status="ACTIVE" />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(dept.id);
                            setName(dept.name);
                            setDescription(dept.description ?? '');
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-[#2546c4] hover:bg-blue-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeactivate(dept.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Deactivate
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

export default DepartmentsPage;
