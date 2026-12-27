import { useState } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { prescriptionService } from '../../services/prescriptionService';
import { getErrorMessage } from '../../utils/getErrorMessage';

interface MedicineFormItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

const emptyItem = (): MedicineFormItem => ({
  medicineName: '',
  dosage: '',
  frequency: '',
  duration: '',
  instructions: '',
});

const DoctorPrescriptionsPage = () => {
  const [appointmentId, setAppointmentId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<MedicineFormItem[]>([emptyItem()]);
  const [submitting, setSubmitting] = useState(false);

  const updateItem = (
    index: number,
    field: keyof MedicineFormItem,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await prescriptionService.createPrescription({
        appointmentId: Number(appointmentId),
        diagnosis,
        notes,
        items,
      });
      toast.success('Prescription created successfully');
      setAppointmentId('');
      setDiagnosis('');
      setNotes('');
      setItems([emptyItem()]);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create prescription'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <FileText className="h-5 w-5 text-[#2546c4]" />
        <h1>Create Prescription</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Completed Appointment ID
            </label>
            <input
              type="number"
              required
              min={1}
              placeholder="e.g., 1"
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Diagnosis
            </label>
            <input
              type="text"
              required
              placeholder="Primary diagnosis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Clinical Notes (Optional)
          </label>
          <input
            type="text"
            placeholder="Rest, follow-up instructions, etc."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
          />
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Medicines</h2>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, emptyItem()])}
              className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#2546c4] hover:bg-blue-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Medicine
            </button>
          </div>

          {items.map((item, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-5"
            >
              <input
                type="text"
                required
                placeholder="Medicine name*"
                value={item.medicineName}
                onChange={(e) =>
                  updateItem(idx, 'medicineName', e.target.value)
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2546c4]"
              />
              <input
                type="text"
                placeholder="Dosage (e.g., 500mg)"
                value={item.dosage}
                onChange={(e) => updateItem(idx, 'dosage', e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2546c4]"
              />
              <input
                type="text"
                placeholder="Frequency (e.g., BID)"
                value={item.frequency}
                onChange={(e) => updateItem(idx, 'frequency', e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2546c4]"
              />
              <input
                type="text"
                placeholder="Duration (e.g., 5 days)"
                value={item.duration}
                onChange={(e) => updateItem(idx, 'duration', e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2546c4]"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Instructions"
                  value={item.instructions}
                  onChange={(e) =>
                    updateItem(idx, 'instructions', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2546c4]"
                />
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                    aria-label="Remove medicine"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 rounded-lg bg-[#2546c4] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1e3aa8] disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Issue Prescription'}
        </button>
      </form>
    </div>
  );
};

export default DoctorPrescriptionsPage;
