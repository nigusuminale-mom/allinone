package com.allinone.marketplace.business.dto;

import com.allinone.marketplace.business.domain.VerificationStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

public final class BusinessDtos {

    private BusinessDtos() {}

    public record CreateBusinessRequest(
            @NotBlank String name,
            @NotBlank String categoryCode,
            String description,
            @NotBlank String address,
            String city,
            @NotBlank String phone,
            @Email String email,
            boolean deliveryAvailable,
            @NotNull @DecimalMin("0.00") BigDecimal deliveryFee,
            @NotNull @DecimalMin("0.00") BigDecimal minOrderAmount,
            String tinNumber,
            String bankName,
            String bankAccountNumber
    ) {}

    public record VerifyBusinessRequest(
            @NotNull VerificationStatus status
    ) {}

    public record BusinessResponse(
            UUID id,
            String name,
            String slug,
            String categoryCode,
            String categoryName,
            String description,
            String address,
            String city,
            String phone,
            String email,
            boolean deliveryAvailable,
            BigDecimal deliveryFee,
            BigDecimal minOrderAmount,
            VerificationStatus verificationStatus,
            boolean isOpen
    ) {}
}
