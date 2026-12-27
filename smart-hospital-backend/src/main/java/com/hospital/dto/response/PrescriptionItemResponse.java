package com.hospital.dto.response;

public record PrescriptionItemResponse(

        Long id,
        String medicineName,
        String dosage,
        String frequency,
        String duration,
        String instructions

) {}
