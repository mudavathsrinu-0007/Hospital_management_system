import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import { prescriptionService } from '../../services/prescriptionService';
import type { Prescription } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { getErrorMessage } from '../../utils/getErrorMessage';

const PrescriptionsPage = () => {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPrescriptions = async () => {
      try {
        const data = await prescriptionService.getMyPrescriptions();
        setPrescriptions(data);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load prescriptions'));
      } finally {
        setLoading(false);
      }
    };
    void loadPrescriptions();
  }, []);

  if (loading) {
    return <Loader message="Loading prescriptions..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <FileText className="h-5 w-5 text-[#2546c4]" />
        <h1>My Prescriptions</h1>
      </div>

      {prescriptions.length === 0 ? (
        <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
          No prescriptions issued yet.
        </div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((rx) => (
            <div
              key={rx.id}
              className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Diagnosis: {rx.diagnosis}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Appointment #{rx.appointmentId} •{' '}
                    {formatDate(rx.prescribedAt.split('T')[0])}
                  </p>
                </div>
              </div>

              {rx.notes && (
                <p className="mt-3 text-sm text-slate-600">Notes: {rx.notes}</p>
              )}

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                      <th className="pb-2">Medicine</th>
                      <th className="pb-2">Dosage</th>
                      <th className="pb-2">Frequency</th>
                      <th className="pb-2">Duration</th>
                      <th className="pb-2">Instructions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rx.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 font-medium text-slate-800">
                          {item.medicineName}
                        </td>
                        <td className="py-2.5 text-slate-600">
                          {item.dosage || '-'}
                        </td>
                        <td className="py-2.5 text-slate-600">
                          {item.frequency || '-'}
                        </td>
                        <td className="py-2.5 text-slate-600">
                          {item.duration || '-'}
                        </td>
                        <td className="py-2.5 text-slate-600">
                          {item.instructions || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrescriptionsPage;
