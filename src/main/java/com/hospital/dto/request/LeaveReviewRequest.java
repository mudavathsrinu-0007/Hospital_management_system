package com.hospital.dto.request;

import com.hospital.enums.LeaveStatus;
import jakarta.validation.constraints.NotNull;

public record LeaveReviewRequest(

        @NotNull(message = "Review status is required")
        LeaveStatus status,

        String remarks

) {}
