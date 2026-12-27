package com.hospital.controller;

import com.hospital.dto.request.AppointmentBookingRequest;
import com.hospital.dto.response.AppointmentResponse;
import com.hospital.dto.response.AppointmentSlotResponse;
import com.hospital.repository.UserRepository;
import com.hospital.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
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

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final UserRepository userRepository;

    public AppointmentController(
            AppointmentService appointmentService,
            UserRepository userRepository) {

        this.appointmentService = appointmentService;
        this.userRepository = userRepository;
    }

    // --- Patient endpoints (/api/patient/appointments/**) ---

    @GetMapping("/patient/appointments/slots")
    public ResponseEntity<List<AppointmentSlotResponse>> getAvailableSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        return ResponseEntity.ok(appointmentService.getAvailableSlots(doctorId, date));
    }

    @PostMapping("/patient/appointments")
    public ResponseEntity<AppointmentResponse> bookAppointment(
            Authentication authentication,
            @Valid @RequestBody AppointmentBookingRequest request) {

        Long patientUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(appointmentService.bookAppointment(patientUserId, request));
    }

    @GetMapping("/patient/appointments")
    public ResponseEntity<List<AppointmentResponse>> getMyAppointments(Authentication authentication) {
        Long patientUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(appointmentService.getMyAppointments(patientUserId));
    }

    @PutMapping("/patient/appointments/{id}/reschedule")
    public ResponseEntity<AppointmentResponse> rescheduleAppointment(
            Authentication authentication,
            @PathVariable Long id,
            @RequestParam Long newSlotId) {

        Long patientUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(appointmentService.rescheduleAppointment(id, patientUserId, newSlotId));
    }

    @DeleteMapping("/patient/appointments/{id}/cancel")
    public ResponseEntity<Void> cancelAppointment(
            Authentication authentication,
            @PathVariable Long id) {

        Long patientUserId = AuthUserHelper.getUserId(authentication, userRepository);
        appointmentService.cancelAppointment(id, patientUserId);
        return ResponseEntity.noContent().build();
    }

    // --- Doctor endpoints (/api/doctor/appointments/**) ---

    @GetMapping("/doctor/appointments")
    public ResponseEntity<List<AppointmentResponse>> getDoctorAppointments(
            Authentication authentication,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(appointmentService.getDoctorAppointments(doctorUserId, date));
    }

    @PatchMapping("/doctor/appointments/{id}/complete")
    public ResponseEntity<AppointmentResponse> completeAppointment(
            Authentication authentication,
            @PathVariable Long id) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(appointmentService.completeAppointment(id, doctorUserId));
    }

    @PatchMapping("/doctor/appointments/{id}/no-show")
    public ResponseEntity<AppointmentResponse> markNoShow(
            Authentication authentication,
            @PathVariable Long id) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.ok(appointmentService.markNoShow(id, doctorUserId));
    }
}
