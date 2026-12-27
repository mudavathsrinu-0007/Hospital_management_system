package com.hospital.service;

import com.hospital.dto.request.DoctorAccountCreateRequest;
import com.hospital.dto.request.LeaveReviewRequest;
import com.hospital.dto.response.DoctorResponse;
import com.hospital.dto.response.LeaveRequestResponse;
import com.hospital.dto.response.UserResponse;
import com.hospital.entity.Department;
import com.hospital.entity.Doctor;
import com.hospital.entity.User;
import com.hospital.enums.Role;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.DuplicateResourceException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DepartmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final LeaveRequestService leaveRequestService;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            UserRepository userRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            DepartmentRepository departmentRepository,
            AppointmentRepository appointmentRepository,
            LeaveRequestService leaveRequestService,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.departmentRepository = departmentRepository;
        this.appointmentRepository = appointmentRepository;
        this.leaveRequestService = leaveRequestService;
        this.passwordEncoder = passwordEncoder;
    }

    // Create DOCTOR user account and linked Doctor profile in one transaction
    @Transactional
    public DoctorResponse createDoctorAccount(
            Long adminUserId,
            DoctorAccountCreateRequest request) {

        requireActiveSuperAdmin(adminUserId);

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Email already registered");
        }

        String licenseNumber = request.licenseNumber().trim();
        if (doctorRepository.existsByLicenseNumber(licenseNumber)) {
            throw new DuplicateResourceException("License number already registered");
        }

        Department department = departmentRepository.findById(request.departmentId())
                .filter(Department::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setPhone(request.phone());
        user.setRole(Role.DOCTOR);
        user.setActive(true);
        User savedUser = userRepository.save(user);

        Doctor doctor = new Doctor();
        doctor.setUser(savedUser);
        doctor.setDepartment(department);
        doctor.setLicenseNumber(licenseNumber);
        doctor.setQualification(request.qualification());
        doctor.setExperienceYears(request.experienceYears());
        doctor.setConsultationFee(request.consultationFee());
        doctor.setActive(true);

        Doctor savedDoctor = doctorRepository.save(doctor);

        return new DoctorResponse(
                savedDoctor.getId(),
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getPhone(),
                department.getId(),
                department.getName(),
                savedDoctor.getQualification(),
                savedDoctor.getExperienceYears(),
                savedDoctor.getConsultationFee()
        );
    }

    // Enable or disable a user account (syncs Doctor active status if applicable)
    @Transactional
    public UserResponse setUserActiveStatus(
            Long adminUserId,
            Long targetUserId,
            boolean active) {

        requireActiveSuperAdmin(adminUserId);

        if (adminUserId.equals(targetUserId) && !active) {
            throw new BusinessRuleException("Admin cannot deactivate their own account");
        }

        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        targetUser.setActive(active);
        User savedUser = userRepository.save(targetUser);

        doctorRepository.findByUser_Id(targetUserId)
                .ifPresent(doctor -> doctor.setActive(active));

        return UserResponse.from(savedUser);
    }

    // Admin dashboard statistics
    @Transactional(readOnly = true)
    public Map<String, Long> getDashboardStatistics() {
        Map<String, Long> statistics = new LinkedHashMap<>();

        statistics.put("totalUsers", userRepository.count());
        statistics.put("totalPatients", patientRepository.count());
        statistics.put("totalDoctors", doctorRepository.count());
        statistics.put("totalAppointments", appointmentRepository.count());

        return statistics;
    }

    // Admin reviews doctor leave
    @Transactional
    public LeaveRequestResponse reviewLeaveRequest(
            Long adminUserId,
            Long leaveId,
            LeaveReviewRequest request) {

        return leaveRequestService.reviewLeaveRequest(leaveId, adminUserId, request);
    }

    private void requireActiveSuperAdmin(Long adminUserId) {
        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        if (admin.getRole() != Role.SUPER_ADMIN || !admin.isActive()) {
            throw new BusinessRuleException("Only an active Super Admin can perform this action");
        }
    }
}
