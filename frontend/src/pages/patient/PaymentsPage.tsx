import { useCallback, useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import { appointmentService } from '../../services/appointmentService';
import { paymentService } from '../../services/paymentService';
import type { Appointment, Payment } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/formatters';
import { getErrorMessage } from '../../utils/getErrorMessage';

const PaymentsPage = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadPayments = useCallback(async (appointmentId: string) => {
    if (!appointmentId) {
      setPayments([]);
      return;
    }
    try {
      const data = await paymentService.getPaymentByAppointment(
        Number(appointmentId)
      );
      setPayments(data);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load payments'));
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const appts: Appointment[] =
          await appointmentService.getMyAppointments();
        const payable = appts.filter(
          (a) => a.status !== 'CANCELLED' && a.status !== 'RESCHEDULED'
        );
        setAppointments(payable);
        if (payable.length > 0) {
          const firstId = String(payable[0].id);
          setSelectedAppointmentId(firstId);
          await loadPayments(firstId);
        }
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load appointments'));
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, [loadPayments]);

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointmentId) return;
    setSubmitting(true);
    try {
      await paymentService.createPayment({
        appointmentId: Number(selectedAppointmentId),
        paymentMethod,
      });
      toast.success('Payment record created');
      await loadPayments(selectedAppointmentId);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create payment'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader message="Loading payments..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <CreditCard className="h-5 w-5 text-[#2546c4]" />
        <h1>My Payments</h1>
      </div>

      {/* Create Payment Card */}
      <form
        onSubmit={handleCreatePayment}
        className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
      >
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Initiate Appointment Payment
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Appointment
            </label>
            <select
              value={selectedAppointmentId}
              onChange={(e) => {
                setSelectedAppointmentId(e.target.value);
                void loadPayments(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            >
              {appointments.length === 0 ? (
                <option value="">No payable appointments</option>
              ) : (
                appointments.map((a) => (
                  <option key={a.id} value={a.id}>
                    #{a.id} – {a.doctorName} ({formatDate(a.appointmentDate)})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2546c4]"
            >
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
              <option value="CASH">Cash at Desk</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting || !selectedAppointmentId}
              className="w-full rounded-lg bg-[#2546c4] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1e3aa8] disabled:opacity-50"
            >
              {submitting ? 'Processing...' : 'Create Payment'}
            </button>
          </div>
        </div>
      </form>

      {/* Payments Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Payment History
        </h2>

        {payments.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No payments recorded for this appointment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="pb-3">Payment ID</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-medium text-slate-800">
                      #{p.id}
                    </td>
                    <td className="py-3 text-slate-700">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="py-3 text-slate-600">{p.paymentMethod}</td>
                    <td className="py-3">
                      <StatusBadge status={p.status} />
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

export default PaymentsPage;
