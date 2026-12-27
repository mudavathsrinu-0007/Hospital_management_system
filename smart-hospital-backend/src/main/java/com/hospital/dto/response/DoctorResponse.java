package com.hospital.dto.response;

import java.math.BigDecimal;

public record DoctorResponse(

        Long id,
        Long userId,
        String fullName,
        String email,
        String phone,
        Long departmentId,
        String departmentName,
        String qualification,
        Integer experienceYears,
        BigDecimal consultationFee

) {}
