package com.hospital.dto.response;

import com.hospital.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(

        Long id,
        Long appointmentId,
        BigDecimal amount,
        String paymentMethod,
        String transactionReference,
        PaymentStatus status,
        LocalDateTime paidAt

) {}
