package com.hospital.controller;

import com.hospital.dto.request.PrescriptionCreateRequest;
import com.hospital.dto.response.PrescriptionResponse;
import com.hospital.repository.UserRepository;
import com.hospital.service.PrescriptionService;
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
@RequestMapping("/api")
public class PrescriptionController {

    private final PrescriptionService prescriptionService;
    private final UserRepository userRepository;

    public PrescriptionController(
            PrescriptionService prescriptionService,
            UserRepository userRepository) {

        this.prescriptionService = prescriptionService;
        this.userRepository = userRepository;
    }

    @PostMapping("/doctor/prescriptions")
    public ResponseEntity<PrescriptionResponse> createPrescription(
            Authentication authentication,
            @Valid @RequestBody PrescriptionCreateRequest request) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(prescriptionService.createPrescription(doctorUserId, request));
    }

    @GetMapping("/patient/prescriptions")
    public ResponseEntity<List<PrescriptionResponse>> getMyPrescriptions(Authentication authentication) {
        Long patientUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(prescriptionService.getPatientPrescriptions(patientUserId));
    }
}
