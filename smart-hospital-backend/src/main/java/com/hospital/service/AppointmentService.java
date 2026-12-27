package com.hospital.service;

import com.hospital.dto.request.AppointmentBookingRequest;
import com.hospital.dto.response.AppointmentResponse;
import com.hospital.dto.response.AppointmentSlotResponse;
import com.hospital.entity.Appointment;
import com.hospital.entity.AppointmentSlot;
import com.hospital.entity.Doctor;
import com.hospital.entity.Patient;
import com.hospital.enums.AppointmentStatus;
import com.hospital.enums.LeaveStatus;
import com.hospital.enums.SlotStatus;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.AppointmentSlotRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.LeaveRequestRepository;
import com.hospital.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AppointmentSlotRepository slotRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final LeaveRequestRepository leaveRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            AppointmentSlotRepository slotRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            LeaveRequestRepository leaveRepository) {

        this.appointmentRepository = appointmentRepository;
        this.slotRepository = slotRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.leaveRepository = leaveRepository;
    }

    // Browse available slots for a doctor on a date
    @Transactional(readOnly = true)
    public List<AppointmentSlotResponse> getAvailableSlots(Long doctorId, LocalDate date) {
        if (date == null || date.isBefore(LocalDate.now())) {
            throw new BusinessRuleException("Date must be today or in the future");
        }

        Doctor doctor = doctorRepository.findById(doctorId)
                .filter(Doctor::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        return slotRepository.findByDoctor_IdAndSlotDateAndStatus(doctor.getId(), date, SlotStatus.AVAILABLE)
                .stream()
                .map(slot -> new AppointmentSlotResponse(
                        slot.getId(),
                        slot.getDoctor().getId(),
                        slot.getSlotDate(),
                        slot.getStartTime(),
                        slot.getEndTime(),
                        slot.getStatus()
                ))
                .toList();
    }

    // Patient books an available slot
    @Transactional
    public AppointmentResponse bookAppointment(
            Long patientUserId,
            AppointmentBookingRequest request) {

        Patient patient = patientRepository.findByUser_Id(patientUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        AppointmentSlot slot = slotRepository.findByIdForUpdate(request.slotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        validateSlotBookable(slot);

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(slot.getDoctor());
        appointment.setAppointmentSlot(slot);
        appointment.setAppointmentDate(slot.getSlotDate());
        appointment.setReason(request.reason());
        appointment.setStatus(AppointmentStatus.BOOKED);

        slot.setStatus(SlotStatus.BOOKED);

        Appointment saved = appointmentRepository.save(appointment);
        return mapToResponse(saved);
    }

    // Patient reschedules an existing booked appointment to a new slot
    @Transactional
    public AppointmentResponse rescheduleAppointment(
            Long appointmentId,
            Long patientUserId,
            Long newSlotId) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatient().getUser().getId().equals(patientUserId)) {
            throw new BusinessRuleException("You cannot reschedule another patient's appointment");
        }

        if (appointment.getStatus() != AppointmentStatus.BOOKED) {
            throw new BusinessRuleException("Only booked appointments can be rescheduled");
        }

        if (appointment.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new BusinessRuleException("Cannot reschedule a past appointment");
        }

        Long oldSlotId = appointment.getAppointmentSlot().getId();
        if (oldSlotId.equals(newSlotId)) {
            throw new BusinessRuleException("New slot must be different from the current slot");
        }

        // Lock slots in deterministic ID order to prevent deadlocks
        AppointmentSlot oldSlot;
        AppointmentSlot newSlot;
        if (oldSlotId < newSlotId) {
            oldSlot = lockSlot(oldSlotId);
            newSlot = lockSlot(newSlotId);
        } else {
            newSlot = lockSlot(newSlotId);
            oldSlot = lockSlot(oldSlotId);
        }

        validateSlotBookable(newSlot);

        // Reserve new slot first, then release old slot
        newSlot.setStatus(SlotStatus.BOOKED);
        oldSlot.setStatus(SlotStatus.AVAILABLE);

        appointment.setAppointmentSlot(newSlot);
        appointment.setDoctor(newSlot.getDoctor());
        appointment.setAppointmentDate(newSlot.getSlotDate());

        return mapToResponse(appointmentRepository.save(appointment));
    }

    // Patient views own appointments
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getMyAppointments(Long patientUserId) {
        Patient patient = patientRepository.findByUser_Id(patientUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        return appointmentRepository.findByPatient_IdOrderByAppointmentDateDesc(patient.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Doctor views daily appointments
    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDoctorAppointments(Long doctorUserId, LocalDate date) {
        Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        return appointmentRepository.findByDoctor_IdAndAppointmentDate(doctor.getId(), date)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Patient cancels own booking
    @Transactional
    public void cancelAppointment(Long appointmentId, Long patientUserId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatient().getUser().getId().equals(patientUserId)) {
            throw new BusinessRuleException("You cannot cancel another patient's appointment");
        }

        if (appointment.getStatus() != AppointmentStatus.BOOKED) {
            throw new BusinessRuleException("Only booked appointments can be cancelled");
        }

        if (appointment.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new BusinessRuleException("Cannot cancel a past appointment");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.getAppointmentSlot().setStatus(SlotStatus.AVAILABLE);
    }

    // Doctor marks appointment as COMPLETED
    @Transactional
    public AppointmentResponse completeAppointment(Long appointmentId, Long doctorUserId) {
        Appointment appointment = findBookedDoctorAppointment(appointmentId, doctorUserId);
        appointment.setStatus(AppointmentStatus.COMPLETED);
        return mapToResponse(appointmentRepository.save(appointment));
    }

    // Doctor marks appointment as NO_SHOW
    @Transactional
    public AppointmentResponse markNoShow(Long appointmentId, Long doctorUserId) {
        Appointment appointment = findBookedDoctorAppointment(appointmentId, doctorUserId);
        appointment.setStatus(AppointmentStatus.NO_SHOW);
        return mapToResponse(appointmentRepository.save(appointment));
    }

    private AppointmentSlot lockSlot(Long slotId) {
        return slotRepository.findByIdForUpdate(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));
    }

    private void validateSlotBookable(AppointmentSlot slot) {
        if (slot.getStatus() != SlotStatus.AVAILABLE) {
            throw new BusinessRuleException("Appointment slot is not available");
        }

        if (slot.getSlotDate().isBefore(LocalDate.now())) {
            throw new BusinessRuleException("Cannot book an appointment in the past");
        }

        Doctor doctor = slot.getDoctor();
        if (!doctor.isActive()) {
            throw new BusinessRuleException("Doctor is not available");
        }

        boolean onLeave = leaveRepository
                .findByDoctor_IdAndStatus(doctor.getId(), LeaveStatus.APPROVED)
                .stream()
                .anyMatch(leave ->
                        !slot.getSlotDate().isBefore(leave.getStartDate())
                                && !slot.getSlotDate().isAfter(leave.getEndDate()));

        if (onLeave) {
            throw new BusinessRuleException("Doctor is on approved leave");
        }
    }

    private Appointment findBookedDoctorAppointment(Long appointmentId, Long doctorUserId) {
        Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new BusinessRuleException("You cannot update another doctor's appointment");
        }

        if (appointment.getStatus() != AppointmentStatus.BOOKED) {
            throw new BusinessRuleException("Only booked appointments can be updated");
        }

        return appointment;
    }

    private AppointmentResponse mapToResponse(Appointment appointment) {
        AppointmentSlot slot = appointment.getAppointmentSlot();

        return new AppointmentResponse(
                appointment.getId(),
                appointment.getPatient().getId(),
                appointment.getPatient().getUser().getFullName(),
                appointment.getDoctor().getId(),
                appointment.getDoctor().getUser().getFullName(),
                slot.getId(),
                appointment.getAppointmentDate(),
                slot.getStartTime(),
                slot.getEndTime(),
                appointment.getReason(),
                appointment.getStatus()
        );
    }
}
