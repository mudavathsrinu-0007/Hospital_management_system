package com.hospital.controller;

import com.hospital.dto.request.PaymentCreateRequest;
import com.hospital.dto.response.PaymentResponse;
import com.hospital.repository.UserRepository;
import com.hospital.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/patient/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final UserRepository userRepository;

    public PaymentController(
            PaymentService paymentService,
            UserRepository userRepository) {

        this.paymentService = paymentService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<PaymentResponse> createPayment(
            Authentication authentication,
            @Valid @RequestBody PaymentCreateRequest request) {

        Long patientUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(paymentService.createPayment(patientUserId, request));
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<List<PaymentResponse>> getAppointmentPayments(
            Authentication authentication,
            @PathVariable Long appointmentId) {

        Long patientUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(paymentService.getAppointmentPayments(patientUserId, appointmentId));
    }
}
