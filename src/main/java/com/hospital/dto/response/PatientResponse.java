package com.hospital.dto.response;

import com.hospital.enums.BloodGroup;
import com.hospital.enums.Gender;

import java.time.LocalDate;

public record PatientResponse(

        Long id,
        Long userId,
        String fullName,
        String email,
        String phone,
        LocalDate dateOfBirth,
        Gender gender,
        String address,
        BloodGroup bloodGroup

) {}
