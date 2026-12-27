package com.hospital.service;

import com.hospital.dto.request.DoctorCreateRequest;
import com.hospital.dto.response.DoctorResponse;
import com.hospital.entity.Department;
import com.hospital.entity.Doctor;
import com.hospital.entity.User;
import com.hospital.enums.Role;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.DuplicateResourceException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.DepartmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    public DoctorService(
            DoctorRepository doctorRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository) {

        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
    }

    // Create doctor profile for an existing DOCTOR user
    @Transactional
    public DoctorResponse createDoctor(DoctorCreateRequest request) {
        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getRole() != Role.DOCTOR) {
            throw new BusinessRuleException("User must have DOCTOR role");
        }

        if (!user.isActive()) {
            throw new BusinessRuleException("User account is inactive");
        }

        if (doctorRepository.findByUser_Id(user.getId()).isPresent()) {
            throw new DuplicateResourceException("Doctor profile already exists");
        }

        String licenseNumber = request.licenseNumber().trim();
        if (doctorRepository.existsByLicenseNumber(licenseNumber)) {
            throw new DuplicateResourceException("License number already registered");
        }

        Department department = departmentRepository.findById(request.departmentId())
                .filter(Department::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        Doctor doctor = new Doctor();
        doctor.setUser(user);
        doctor.setDepartment(department);
        doctor.setLicenseNumber(licenseNumber);
        doctor.setQualification(request.qualification());
        doctor.setExperienceYears(request.experienceYears());
        doctor.setConsultationFee(request.consultationFee());

        return mapToResponse(doctorRepository.save(doctor));
    }

    // Browse all active doctors
    @Transactional(readOnly = true)
    public List<DoctorResponse> getAllDoctors() {
        return doctorRepository.findByIsActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Browse doctors by department
    @Transactional(readOnly = true)
    public List<DoctorResponse> getDoctorsByDepartment(Long departmentId) {
        return doctorRepository.findByDepartment_IdAndIsActiveTrue(departmentId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get doctor by ID
    @Transactional(readOnly = true)
    public DoctorResponse getDoctorById(Long id) {
        Doctor doctor = findDoctor(id);
        return mapToResponse(doctor);
    }

    // Deactivate doctor
    @Transactional
    public void deactivateDoctor(Long id) {
        Doctor doctor = findDoctor(id);
        doctor.setActive(false);
        doctor.getUser().setActive(false);
    }

    private Doctor findDoctor(Long id) {
        return doctorRepository.findById(id)
                .filter(Doctor::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    private DoctorResponse mapToResponse(Doctor doctor) {
        return new DoctorResponse(
                doctor.getId(),
                doctor.getUser().getId(),
                doctor.getUser().getFullName(),
                doctor.getUser().getEmail(),
                doctor.getUser().getPhone(),
                doctor.getDepartment().getId(),
                doctor.getDepartment().getName(),
                doctor.getQualification(),
                doctor.getExperienceYears(),
                doctor.getConsultationFee()
        );
    }
}
