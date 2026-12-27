package com.hospital.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PrescriptionItemRequest(

        @NotBlank
        @Size(max = 255)
        String medicineName,

        @Size(max = 255)
        String dosage,

        @Size(max = 255)
        String frequency,

        @Size(max = 255)
        String duration,

        @Size(max = 255)
        String instructions

) {}
