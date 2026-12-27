package com.hospital.service;

import com.hospital.dto.request.LeaveRequestCreateRequest;
import com.hospital.dto.request.LeaveReviewRequest;
import com.hospital.dto.response.LeaveRequestResponse;
import com.hospital.entity.Doctor;
import com.hospital.entity.LeaveRequest;
import com.hospital.entity.User;
import com.hospital.enums.LeaveStatus;
import com.hospital.enums.Role;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.LeaveRequestRepository;
import com.hospital.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;

    public LeaveRequestService(
            LeaveRequestRepository leaveRepository,
            DoctorRepository doctorRepository,
            UserRepository userRepository) {

        this.leaveRepository = leaveRepository;
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
    }

    // Doctor submits leave request
    @Transactional
    public LeaveRequestResponse createLeaveRequest(
            Long doctorUserId,
            LeaveRequestCreateRequest request) {

        if (request.endDate().isBefore(request.startDate())) {
            throw new BusinessRuleException("End date cannot be before start date");
        }

        Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        boolean overlapping = leaveRepository
                .findByDoctor_IdOrderByCreatedAtDesc(doctor.getId())
                .stream()
                .filter(leave -> leave.getStatus() != LeaveStatus.REJECTED)
                .anyMatch(leave ->
                        !request.startDate().isAfter(leave.getEndDate())
                                && !request.endDate().isBefore(leave.getStartDate()));

        if (overlapping) {
            throw new BusinessRuleException("An overlapping leave request already exists");
        }

        LeaveRequest leave = new LeaveRequest();
        leave.setDoctor(doctor);
        leave.setStartDate(request.startDate());
        leave.setEndDate(request.endDate());
        leave.setReason(request.reason());
        leave.setStatus(LeaveStatus.PENDING);

        return mapToResponse(leaveRepository.save(leave));
    }

    // Doctor views own leave requests
    @Transactional(readOnly = true)
    public List<LeaveRequestResponse> getDoctorLeaves(Long doctorUserId) {
        Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        return leaveRepository.findByDoctor_IdOrderByCreatedAtDesc(doctor.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Admin views pending requests
    @Transactional(readOnly = true)
    public List<LeaveRequestResponse> getPendingRequests() {
        return leaveRepository.findByStatus(LeaveStatus.PENDING)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Admin reviews a leave request
    @Transactional
    public LeaveRequestResponse reviewLeaveRequest(
            Long leaveId,
            Long adminUserId,
            LeaveReviewRequest request) {

        if (request.status() == LeaveStatus.PENDING) {
            throw new BusinessRuleException("Review status must be APPROVED or REJECTED");
        }

        LeaveRequest leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new BusinessRuleException("Leave request has already been reviewed");
        }

        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        if (admin.getRole() != Role.SUPER_ADMIN || !admin.isActive()) {
            throw new BusinessRuleException("Only an active Super Admin can review leave");
        }

        leave.setStatus(request.status());
        leave.setReviewedBy(admin);
        leave.setReviewedAt(LocalDateTime.now());

        return mapToResponse(leaveRepository.save(leave));
    }

    private LeaveRequestResponse mapToResponse(LeaveRequest leave) {
        return new LeaveRequestResponse(
                leave.getId(),
                leave.getDoctor().getId(),
                leave.getDoctor().getUser().getFullName(),
                leave.getStartDate(),
                leave.getEndDate(),
                leave.getReason(),
                leave.getStatus(),
                leave.getReviewedBy() == null ? null : leave.getReviewedBy().getId(),
                leave.getReviewedAt()
        );
    }
}
