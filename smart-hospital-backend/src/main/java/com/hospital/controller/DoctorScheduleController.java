package com.hospital.controller;

import com.hospital.dto.request.DoctorScheduleRequest;
import com.hospital.dto.response.AppointmentSlotResponse;
import com.hospital.dto.response.DoctorScheduleResponse;
import com.hospital.repository.UserRepository;
import com.hospital.service.DoctorScheduleService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctor/schedules")
public class DoctorScheduleController {

    private final DoctorScheduleService doctorScheduleService;
    private final UserRepository userRepository;

    public DoctorScheduleController(
            DoctorScheduleService doctorScheduleService,
            UserRepository userRepository) {

        this.doctorScheduleService = doctorScheduleService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<DoctorScheduleResponse> createSchedule(
            Authentication authentication,
            @Valid @RequestBody DoctorScheduleRequest request) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(doctorScheduleService.createSchedule(doctorUserId, request));
    }

    @PostMapping("/generate-slots")
    public ResponseEntity<List<AppointmentSlotResponse>> generateSlots(
            Authentication authentication,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(doctorScheduleService.generateSlots(doctorUserId, startDate, endDate));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<DoctorScheduleResponse>> getDoctorSchedules(@PathVariable Long doctorId) {
        return ResponseEntity.ok(doctorScheduleService.getDoctorSchedules(doctorId));
    }

    @DeleteMapping("/{scheduleId}")
    public ResponseEntity<Void> deactivateSchedule(
            Authentication authentication,
            @PathVariable Long scheduleId) {

        Long doctorUserId = AuthUserHelper.getUserId(authentication, userRepository);
        doctorScheduleService.deactivateSchedule(scheduleId, doctorUserId);
        return ResponseEntity.noContent().build();
    }
}
