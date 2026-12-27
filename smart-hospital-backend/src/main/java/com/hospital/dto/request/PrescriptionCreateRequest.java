package com.hospital.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record PrescriptionCreateRequest(

        @NotNull(message = "Appointment ID is required")
        Long appointmentId,

        @NotBlank(message = "Diagnosis is required")
        String diagnosis,

        String notes,

        @NotEmpty(message = "At least one medicine is required")
        List<@Valid PrescriptionItemRequest> items

) {}
