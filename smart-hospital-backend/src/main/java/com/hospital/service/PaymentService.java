package com.hospital.service;

import com.hospital.dto.request.PaymentCreateRequest;
import com.hospital.dto.response.PaymentResponse;
import com.hospital.entity.Appointment;
import com.hospital.entity.Patient;
import com.hospital.entity.Payment;
import com.hospital.enums.AppointmentStatus;
import com.hospital.enums.PaymentStatus;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository) {

        this.paymentRepository = paymentRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    // Create pending payment
    @Transactional
    public PaymentResponse createPayment(
            Long patientUserId,
            PaymentCreateRequest request) {

        Patient patient = patientRepository.findByUser_Id(patientUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new BusinessRuleException("You cannot pay for another patient's appointment");
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED
                || appointment.getStatus() == AppointmentStatus.RESCHEDULED) {
            throw new BusinessRuleException("Payment is not available for this appointment");
        }

        // Amount comes from backend, never from React
        Payment payment = new Payment();
        payment.setAppointment(appointment);
        payment.setAmount(appointment.getDoctor().getConsultationFee());
        payment.setPaymentMethod(request.paymentMethod());
        payment.setStatus(PaymentStatus.PENDING);

        return mapToResponse(paymentRepository.save(payment));
    }

    // Patient views payments for an appointment
    @Transactional(readOnly = true)
    public List<PaymentResponse> getAppointmentPayments(
            Long patientUserId,
            Long appointmentId) {

        Patient patient = patientRepository.findByUser_Id(patientUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new BusinessRuleException("You cannot view another patient's payments");
        }

        return paymentRepository.findByAppointment_Id(appointmentId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private PaymentResponse mapToResponse(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getAppointment().getId(),
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getTransactionReference(),
                payment.getStatus(),
                payment.getPaidAt()
        );
    }
}
