package com.allinone.marketplace.order.dto;

import com.allinone.marketplace.order.domain.OrderStatus;
import com.allinone.marketplace.payment.domain.PaymentMethod;
import com.allinone.marketplace.payment.domain.PaymentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public final class OrderDtos {

    private OrderDtos() {}

    public record CheckoutItemInput(
            @NotNull UUID productId,
            UUID variantId,
            @Min(1) int quantity
    ) {}

    public record CheckoutRequest(
            @NotBlank String idempotencyKey,
            @NotNull UUID deliveryAddressId,
            @NotNull PaymentMethod paymentMethod,
            @NotEmpty @Valid List<CheckoutItemInput> items
    ) {}

    public record OrderResponse(
            UUID id,
            String orderNumber,
            String checkoutReference,
            UUID businessId,
            String businessName,
            OrderStatus status,
            BigDecimal subtotal,
            BigDecimal deliveryFee,
            BigDecimal totalAmount
    ) {}

    public record CheckoutResponse(
            UUID checkoutId,
            String checkoutReference,
            BigDecimal itemsSubtotal,
            BigDecimal deliveryFeesTotal,
            BigDecimal platformFee,
            BigDecimal grandTotal,
            PaymentMethod paymentMethod,
            PaymentStatus paymentStatus,
            String providerReference,
            List<OrderResponse> sellerOrders
    ) {}

    public record UpdateOrderStatusRequest(
            @NotNull OrderStatus status,
            String reason
    ) {}

    public record PaymentCallbackRequest(
            @NotBlank String checkoutReference,
            @NotBlank String providerTxRef,
            @NotBlank String status
    ) {}
}
