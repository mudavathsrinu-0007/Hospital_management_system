package com.hospital.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public record PrescriptionResponse(

        Long id,
        Long appointmentId,
        String diagnosis,
        String notes,
        LocalDateTime prescribedAt,
        List<PrescriptionItemResponse> items

) {}
