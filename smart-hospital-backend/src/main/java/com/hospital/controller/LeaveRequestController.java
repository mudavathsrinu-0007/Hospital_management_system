package com.hospital.controller;

import com.hospital.dto.request.LeaveRequestCreateRequest;
import com.hospital.dto.response.LeaveRequestResponse;
import com.hospital.repository.UserRepository;
import com.hospital.service.LeaveRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/doctor/leaves")
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;
    private final UserRepository userRepository;

    public LeaveRequestController(
            LeaveRequestService leaveRequestService,
            UserRepository userRepository) {

        this.leaveRequestService = leaveRequestService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<LeaveRequestResponse> createLeaveRequest(
            Authentication authentication,
            @Valid @RequestBody LeaveRequestCreateRequest request) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leaveRequestService.createLeaveRequest(doctorUserId, request));
    }

    @GetMapping
    public ResponseEntity<List<LeaveRequestResponse>> getMyLeaves(Authentication authentication) {
        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(leaveRequestService.getDoctorLeaves(doctorUserId));
    }
}
