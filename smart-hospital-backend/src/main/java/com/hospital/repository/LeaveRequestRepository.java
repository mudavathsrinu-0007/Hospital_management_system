package com.hospital.repository;

import com.hospital.entity.LeaveRequest;
import com.hospital.enums.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    List<LeaveRequest> findByDoctor_IdOrderByCreatedAtDesc(Long doctorId);

    List<LeaveRequest> findByStatus(LeaveStatus status);

    List<LeaveRequest> findByDoctor_IdAndStatus(Long doctorId, LeaveStatus status);
}
