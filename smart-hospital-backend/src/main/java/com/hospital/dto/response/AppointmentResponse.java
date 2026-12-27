package com.hospital.dto.response;

import com.hospital.enums.AppointmentStatus;

import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentResponse(

        Long id,
        Long patientId,
        String patientName,
        Long doctorId,
        String doctorName,
        Long slotId,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,
        String reason,
        AppointmentStatus status

) {}
