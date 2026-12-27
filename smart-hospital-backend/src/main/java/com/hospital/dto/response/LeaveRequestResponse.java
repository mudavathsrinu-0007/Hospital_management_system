package com.hospital.dto.response;

import com.hospital.enums.LeaveStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record LeaveRequestResponse(

        Long id,
        Long doctorId,
        String doctorName,
        LocalDate startDate,
        LocalDate endDate,
        String reason,
        LeaveStatus status,
        Long reviewedBy,
        LocalDateTime reviewedAt

) {}
