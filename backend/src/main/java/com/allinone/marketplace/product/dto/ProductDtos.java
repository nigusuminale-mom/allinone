package com.allinone.marketplace.product.dto;

import com.allinone.marketplace.product.domain.ProductStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.UUID;

public final class ProductDtos {

    private ProductDtos() {}

    public record CreateProductRequest(
            @NotNull UUID businessId,
            @NotBlank String categoryName,
            @NotBlank String name,
            String description,
            @NotNull @DecimalMin("0.01") BigDecimal basePrice,
            BigDecimal discountPrice,
            @Min(0) int initialStock,
            String sku,
            boolean requiresPrescription
    ) {}

    public record ModerateProductRequest(
            @NotNull ProductStatus status
    ) {}

    public record ProductResponse(
            UUID id,
            UUID businessId,
            String businessName,
            String categoryName,
            String name,
            String slug,
            String description,
            BigDecimal basePrice,
            BigDecimal discountPrice,
            ProductStatus status,
            boolean isVisible,
            boolean requiresPrescription,
            int availableStock
    ) {}
}
