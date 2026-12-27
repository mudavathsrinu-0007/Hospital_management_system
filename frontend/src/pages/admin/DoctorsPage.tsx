import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Stethoscope, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import type { AdminOutletContext } from '../../layouts/AdminLayout';
import { adminService } from '../../services/adminService';
import { departmentService } from '../../services/departmentService';
import { doctorService } from '../../services/doctorService';
import type { Department, Doctor } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/getErrorMessage';

const DoctorsPage = () => {
  const outletContext = useOutletContext<AdminOutletContext | undefined>();
  const searchQuery = outletContext?.searchQuery?.trim().toLowerCase() ?? '';
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [qualification, setQualification] = useState('');
  const [experienceYears, setExperienceYears] = useState('1');
  const [consultationFee, setConsultationFee] = useState('500');

  const loadData = useCallback(async () => {
    try {
      const [docList, deptList] = await Promise.all([
        doctorService.getAllDoctors(),
        departmentService.getAllDepartments(),
      ]);
      setDoctors(docList);
      setDepartments(deptList);
      if (deptList.length > 0 && !departmentId) {
        setDepartmentId(String(deptList[0].id));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load doctors'));
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminService.createDoctor({
        fullName,
        email,
        password,
        phone: phone || undefined,
        departmentId: Number(departmentId),
        licenseNumber,
        qualification,
        experienceYears: Number(experienceYears),
        consultationFee: Number(consultationFee),
      });
      toast.success('Doctor account created');
      setFullName('');
      setEmail('');
      setPassword('');
      setPhone('');
      setLicenseNumber('');
      setQualification('');
      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create doctor'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (id: number) => {
    try {
      await adminService.deactivateDoctor(id);
      toast.success('Doctor deactivated');
      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to deactivate doctor'));
    }
  };

  const filteredDoctors = useMemo(() => {
    if (!searchQuery) return doctors;
    return doctors.filter(
      (doc) =>
        doc.fullName.toLowerCase().includes(searchQuery) ||
        doc.email.toLowerCase().includes(searchQuery) ||
        doc.departmentName.toLowerCase().includes(searchQuery) ||
        (doc.qualification ?? '').toLowerCase().includes(searchQuery)
    );
  }, [doctors, searchQuery]);

  if (loading) {
    return <Loader message="Loading doctors..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <Stethoscope className="h-5 w-5 text-[#2546c4]" />
        <h1>Manage Doctors</h1>
      </div>

      <form
        onSubmit={handleCreateDoctor}
        className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
      >
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Create Doctor Account
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Full Name*"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <input
            type="email"
            required
            placeholder="Email*"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8 chars)*"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <input
            type="text"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <select
            required
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="License Number*"
            value={licenseNumber}
            onChange={(e) => setLicenseNumber(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <input
            type="text"
            required
            placeholder="Qualification*"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <input
            type="number"
            required
            min={0}
            placeholder="Experience (years)*"
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
          <input
            type="number"
            required
            min={0}
            step="0.01"
            placeholder="Consultation Fee*"
            value={consultationFee}
            onChange={(e) => setConsultationFee(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !departmentId}
          className="mt-5 rounded-lg bg-[#2546c4] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8] disabled:opacity-50"
        >
          {submitting ? 'Creating...' : 'Create Doctor'}
        </button>
      </form>

      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Active Doctors
        </h2>

        {filteredDoctors.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {searchQuery
              ? 'No matching active doctors found.'
              : 'No active doctors found.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Department</th>
                  <th className="pb-3">Fee</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDoctors.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-3 font-medium text-slate-800">
                      {doc.fullName}
                    </td>
                    <td className="py-3 text-slate-600">{doc.email}</td>
                    <td className="py-3 text-slate-600">
                      {doc.departmentName}
                    </td>
                    <td className="py-3 text-slate-700">
                      {formatCurrency(doc.consultationFee)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status="ACTIVE" />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeactivate(doc.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Deactivate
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

export default DoctorsPage;
