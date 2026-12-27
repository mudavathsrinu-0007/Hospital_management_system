package com.hospital.service;

import com.hospital.dto.request.PrescriptionCreateRequest;
import com.hospital.dto.request.PrescriptionItemRequest;
import com.hospital.dto.response.PrescriptionItemResponse;
import com.hospital.dto.response.PrescriptionResponse;
import com.hospital.entity.Appointment;
import com.hospital.entity.Doctor;
import com.hospital.entity.Patient;
import com.hospital.entity.Prescription;
import com.hospital.entity.PrescriptionItem;
import com.hospital.enums.AppointmentStatus;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.DuplicateResourceException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.PrescriptionItemRepository;
import com.hospital.repository.PrescriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final PrescriptionItemRepository itemRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    public PrescriptionService(
            PrescriptionRepository prescriptionRepository,
            PrescriptionItemRepository itemRepository,
            AppointmentRepository appointmentRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository) {

        this.prescriptionRepository = prescriptionRepository;
        this.itemRepository = itemRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
    }

    // Doctor creates prescription
    @Transactional
    public PrescriptionResponse createPrescription(
            Long doctorUserId,
            PrescriptionCreateRequest request) {

        Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new BusinessRuleException("You cannot prescribe for another doctor's appointment");
        }

        if (appointment.getStatus() != AppointmentStatus.COMPLETED) {
            throw new BusinessRuleException("Prescription requires a completed appointment");
        }

        if (prescriptionRepository.existsByAppointment_Id(appointment.getId())) {
            throw new DuplicateResourceException("Prescription already exists for this appointment");
        }

        Prescription prescription = new Prescription();
        prescription.setAppointment(appointment);
        prescription.setDiagnosis(request.diagnosis());
        prescription.setNotes(request.notes());

        Prescription saved = prescriptionRepository.save(prescription);

        List<PrescriptionItem> items = request.items()
                .stream()
                .map(itemRequest -> createItem(saved, itemRequest))
                .toList();

        itemRepository.saveAll(items);

        return mapToResponse(saved, items);
    }

    // Patient views prescription history
    @Transactional(readOnly = true)
    public List<PrescriptionResponse> getPatientPrescriptions(Long patientUserId) {
        Patient patient = patientRepository.findByUser_Id(patientUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        return appointmentRepository.findByPatient_IdOrderByAppointmentDateDesc(patient.getId())
                .stream()
                .map(appointment -> prescriptionRepository.findByAppointment_Id(appointment.getId()).orElse(null))
                .filter(Objects::nonNull)
                .map(prescription -> mapToResponse(
                        prescription,
                        itemRepository.findByPrescription_Id(prescription.getId())))
                .toList();
    }

    private PrescriptionItem createItem(
            Prescription prescription,
            PrescriptionItemRequest request) {

        PrescriptionItem item = new PrescriptionItem();
        item.setPrescription(prescription);
        item.setMedicineName(request.medicineName());
        item.setDosage(request.dosage());
        item.setFrequency(request.frequency());
        item.setDuration(request.duration());
        item.setInstructions(request.instructions());

        return item;
    }

    private PrescriptionResponse mapToResponse(
            Prescription prescription,
            List<PrescriptionItem> items) {

        List<PrescriptionItemResponse> itemResponses = items.stream()
                .map(item -> new PrescriptionItemResponse(
                        item.getId(),
                        item.getMedicineName(),
                        item.getDosage(),
                        item.getFrequency(),
                        item.getDuration(),
                        item.getInstructions()))
                .toList();

        return new PrescriptionResponse(
                prescription.getId(),
                prescription.getAppointment().getId(),
                prescription.getDiagnosis(),
                prescription.getNotes(),
                prescription.getPrescribedAt(),
                itemResponses
        );
    }
}
