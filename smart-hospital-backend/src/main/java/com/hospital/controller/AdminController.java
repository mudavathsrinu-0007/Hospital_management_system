package com.hospital.controller;

import com.hospital.dto.request.DepartmentRequest;
import com.hospital.dto.request.DoctorAccountCreateRequest;
import com.hospital.dto.request.LeaveReviewRequest;
import com.hospital.dto.request.TreatmentRequest;
import com.hospital.dto.response.DepartmentResponse;
import com.hospital.dto.response.DoctorResponse;
import com.hospital.dto.response.LeaveRequestResponse;
import com.hospital.dto.response.TreatmentResponse;
import com.hospital.dto.response.UserResponse;
import com.hospital.repository.UserRepository;
import com.hospital.service.AdminService;
import com.hospital.service.DepartmentService;
import com.hospital.service.DoctorService;
import com.hospital.service.LeaveRequestService;
import com.hospital.service.TreatmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final DoctorService doctorService;
    private final DepartmentService departmentService;
    private final TreatmentService treatmentService;
    private final LeaveRequestService leaveRequestService;
    private final UserRepository userRepository;

    public AdminController(
            AdminService adminService,
            DoctorService doctorService,
            DepartmentService departmentService,
            TreatmentService treatmentService,
            LeaveRequestService leaveRequestService,
            UserRepository userRepository) {

        this.adminService = adminService;
        this.doctorService = doctorService;
        this.departmentService = departmentService;
        this.treatmentService = treatmentService;
        this.leaveRequestService = leaveRequestService;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Long>> getDashboardStatistics() {
        return ResponseEntity.ok(adminService.getDashboardStatistics());
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorResponse> createDoctorAccount(
            Authentication authentication,
            @Valid @RequestBody DoctorAccountCreateRequest request) {

        Long adminUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createDoctorAccount(adminUserId, request));
    }

    @DeleteMapping("/doctors/{id}")
    public ResponseEntity<Void> deactivateDoctor(@PathVariable Long id) {
        doctorService.deactivateDoctor(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserResponse> setUserActiveStatus(
            Authentication authentication,
            @PathVariable Long id,
            @RequestParam boolean active) {

        Long adminUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(adminService.setUserActiveStatus(adminUserId, id, active));
    }

    @PostMapping("/departments")
    public ResponseEntity<DepartmentResponse> createDepartment(
            @Valid @RequestBody DepartmentRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(departmentService.createDepartment(request));
    }

    @PutMapping("/departments/{id}")
    public ResponseEntity<DepartmentResponse> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentRequest request) {

        return ResponseEntity.ok(departmentService.updateDepartment(id, request));
    }

    @DeleteMapping("/departments/{id}")
    public ResponseEntity<Void> deactivateDepartment(@PathVariable Long id) {
        departmentService.deactivateDepartment(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/treatments")
    public ResponseEntity<TreatmentResponse> createTreatment(
            @Valid @RequestBody TreatmentRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(treatmentService.createTreatment(request));
    }

    @PutMapping("/treatments/{id}")
    public ResponseEntity<TreatmentResponse> updateTreatment(
            @PathVariable Long id,
            @Valid @RequestBody TreatmentRequest request) {

        return ResponseEntity.ok(treatmentService.updateTreatment(id, request));
    }

    @DeleteMapping("/treatments/{id}")
    public ResponseEntity<Void> deactivateTreatment(@PathVariable Long id) {
        treatmentService.deactivateTreatment(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/leaves/pending")
    public ResponseEntity<List<LeaveRequestResponse>> getPendingLeaves() {
        return ResponseEntity.ok(leaveRequestService.getPendingRequests());
    }

    @PatchMapping("/leaves/{id}/review")
    public ResponseEntity<LeaveRequestResponse> reviewLeave(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody LeaveReviewRequest request) {

        Long adminUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(adminService.reviewLeaveRequest(adminUserId, id, request));
    }
}
