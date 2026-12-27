package com.hospital.dto.request;

import com.hospital.enums.BloodGroup;
import com.hospital.enums.Gender;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;

import java.time.LocalDate;

public record PatientProfileRequest(

        @PastOrPresent(message = "Date of birth cannot be in the future")
        LocalDate dateOfBirth,

        @NotNull(message = "Gender is required")
        Gender gender,

        String address,

        BloodGroup bloodGroup

) {}
