package com.hospital.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AppointmentBookingRequest(

        @NotNull(message = "Appointment slot is required")
        Long slotId,

        @Size(max = 255)
        String reason

) {}
