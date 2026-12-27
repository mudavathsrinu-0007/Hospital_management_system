package com.hospital.dto.response;

import java.math.BigDecimal;

public record TreatmentResponse(

        Long id,
        String name,
        String description,
        BigDecimal cost

) {}
