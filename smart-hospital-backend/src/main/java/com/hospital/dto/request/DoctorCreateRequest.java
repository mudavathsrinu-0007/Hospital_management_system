package com.hospital.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record DoctorCreateRequest(

        @NotNull(message = "User ID is required")
        Long userId,

        @NotNull(message = "Department ID is required")
        Long departmentId,

        @NotBlank(message = "License number is required")
        String licenseNumber,

        @NotBlank(message = "Qualification is required")
        String qualification,

        @NotNull
        @Min(value = 0, message = "Experience cannot be negative")
        Integer experienceYears,

        @NotNull
        @DecimalMin(value = "0.0", message = "Fee cannot be negative")
        BigDecimal consultationFee

) {}
