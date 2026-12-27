package com.hospital.service;

import com.hospital.dto.request.PatientProfileRequest;
import com.hospital.dto.response.PatientResponse;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    // Get logged-in patient's profile
    @Transactional(readOnly = true)
    public PatientResponse getMyProfile(Long userId) {
        Patient patient = findPatientByUserId(userId);
        return mapToResponse(patient);
    }

    // Update patient profile
    @Transactional
    public PatientResponse updateProfile(Long userId, PatientProfileRequest request) {
        Patient patient = findPatientByUserId(userId);

        patient.setDateOfBirth(request.dateOfBirth());
        patient.setGender(request.gender());
        patient.setAddress(request.address());
        patient.setBloodGroup(request.bloodGroup());

        return mapToResponse(patientRepository.save(patient));
    }

    // Reusable patient lookup
    private Patient findPatientByUserId(Long userId) {
        return patientRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));
    }

    // Entity to DTO conversion
    private PatientResponse mapToResponse(Patient patient) {
        return new PatientResponse(
                patient.getId(),
                patient.getUser().getId(),
                patient.getUser().getFullName(),
                patient.getUser().getEmail(),
                patient.getUser().getPhone(),
                patient.getDateOfBirth(),
                patient.getGender(),
                patient.getAddress(),
                patient.getBloodGroup()
        );
    }
}
