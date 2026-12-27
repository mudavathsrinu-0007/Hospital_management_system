package com.hospital.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PaymentCreateRequest(

        @NotNull(message = "Appointment ID is required")
        Long appointmentId,

        @NotBlank(message = "Payment method is required")
        String paymentMethod

) {}
