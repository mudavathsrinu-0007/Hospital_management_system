package com.hospital.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record TreatmentRequest(

        @NotBlank(message = "Treatment name is required")
        String name,

        String description,

        @NotNull
        @DecimalMin(value = "0.0", message = "Cost cannot be negative")
        BigDecimal cost

) {}
