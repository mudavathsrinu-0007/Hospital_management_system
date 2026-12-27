import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import { patientService } from '../../services/patientService';
import {
  patientProfileSchema,
  type PatientProfileFormValues,
} from '../../schemas/patientProfileSchema';
import type { Patient } from '../../types';
import { getErrorMessage } from '../../utils/getErrorMessage';

const ProfilePage = () => {
  const [profile, setProfile] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PatientProfileFormValues>({
    resolver: zodResolver(patientProfileSchema),
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await patientService.getProfile();
        setProfile(data);
        reset({
          dateOfBirth: data.dateOfBirth ?? '',
          gender: (data.gender as PatientProfileFormValues['gender']) ?? 'MALE',
          address: data.address ?? '',
          bloodGroup:
            (data.bloodGroup as PatientProfileFormValues['bloodGroup']) ??
            'O_POSITIVE',
        });
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load profile'));
      } finally {
        setLoading(false);
      }
    };
    void loadProfile();
  }, [reset]);

  const onSubmit = async (values: PatientProfileFormValues) => {
    setSaving(true);
    try {
      const updated = await patientService.updateProfile(values);
      setProfile(updated);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading profile..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <UserCheck className="h-5 w-5 text-[#2546c4]" />
        <h1>My Profile</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2546c4] text-xl font-bold text-white">
            {profile?.fullName?.charAt(0).toUpperCase() ?? 'P'}
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            {profile?.fullName}
          </h2>
          <p className="text-sm text-slate-500">{profile?.email}</p>
          <p className="mt-2 text-xs text-slate-400">
            Patient ID: #{profile?.id}
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Update Medical &amp; Personal Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Date of Birth
              </label>
              <input
                type="date"
                {...register('dateOfBirth')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              />
              {errors.dateOfBirth && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.dateOfBirth.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Gender
              </label>
              <select
                {...register('gender')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Blood Group
              </label>
              <select
                {...register('bloodGroup')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              >
                <option value="A_POSITIVE">A+</option>
                <option value="A_NEGATIVE">A-</option>
                <option value="B_POSITIVE">B+</option>
                <option value="B_NEGATIVE">B-</option>
                <option value="AB_POSITIVE">AB+</option>
                <option value="AB_NEGATIVE">AB-</option>
                <option value="O_POSITIVE">O+</option>
                <option value="O_NEGATIVE">O-</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Address
              </label>
              <input
                type="text"
                placeholder="City, State"
                {...register('address')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.address.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 rounded-lg bg-[#2546c4] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1e3aa8] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
