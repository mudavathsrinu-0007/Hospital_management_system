package com.hospital.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;

public record DoctorAccountCreateRequest(

        @NotBlank(message = "Full name is required")
        @Size(max = 150, message = "Full name cannot exceed 150 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        @Size(max = 254, message = "Email is too long")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must contain at least 8 characters")
        String password,

        @Size(max = 30, message = "Phone number is too long")
        String phone,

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

) {
    @AssertTrue(message = "Password cannot exceed 72 UTF-8 bytes")
    public boolean isPasswordLengthValid() {
        return password == null || password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }
}
