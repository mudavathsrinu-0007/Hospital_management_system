package com.hospital.controller;

import com.hospital.dto.request.PatientProfileRequest;
import com.hospital.dto.response.PatientResponse;
import com.hospital.repository.UserRepository;
import com.hospital.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patient/profile")
public class PatientController {

    private final PatientService patientService;
    private final UserRepository userRepository;

    public PatientController(PatientService patientService, UserRepository userRepository) {
        this.patientService = patientService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<PatientResponse> getMyProfile(Authentication authentication) {
        Long userId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(patientService.getMyProfile(userId));
    }

    @PutMapping
    public ResponseEntity<PatientResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody PatientProfileRequest request) {

        Long userId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(patientService.updateProfile(userId, request));
    }
}
