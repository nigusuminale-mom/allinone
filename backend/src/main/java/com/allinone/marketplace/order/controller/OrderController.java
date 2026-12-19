package com.allinone.marketplace.order.controller;

import com.allinone.marketplace.common.api.ApiResponse;
import com.allinone.marketplace.order.dto.OrderDtos.CheckoutRequest;
import com.allinone.marketplace.order.dto.OrderDtos.CheckoutResponse;
import com.allinone.marketplace.order.dto.OrderDtos.OrderResponse;
import com.allinone.marketplace.order.dto.OrderDtos.PaymentCallbackRequest;
import com.allinone.marketplace.order.dto.OrderDtos.UpdateOrderStatusRequest;
import com.allinone.marketplace.order.service.OrderService;
import com.allinone.marketplace.payment.domain.PaymentMethod;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkouts")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<CheckoutResponse>> checkout(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CheckoutRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(orderService.createMultiVendorCheckout(principal.getUsername(), request), "Multi-vendor checkout created"));
    }

    @GetMapping("/orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> myOrders(
            @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.listCustomerOrders(principal.getUsername()), "Customer orders"));
    }

    @PatchMapping("/orders/{orderId}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(
            @PathVariable UUID orderId,
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody(required = false) UpdateOrderStatusRequest request
    ) {
        String reason = request != null && request.reason() != null ? request.reason() : "Cancelled by customer";
        return ResponseEntity.ok(ApiResponse.ok(
                orderService.cancelCustomerOrder(orderId, principal.getUsername(), reason),
                "Order cancelled"
        ));
    }

    @GetMapping("/seller/businesses/{businessId}/orders")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> sellerOrders(
            @PathVariable UUID businessId,
            @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                orderService.listSellerOrders(businessId, principal.getUsername()),
                "Seller business orders"
        ));
    }

    @PatchMapping("/seller/orders/{orderId}/status")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateSellerOrderStatus(
            @PathVariable UUID orderId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                orderService.updateSellerOrderStatus(orderId, principal.getUsername(), request.status()),
                "Order status updated"
        ));
    }

    @PostMapping("/payments/callback/{provider}")
    public ResponseEntity<ApiResponse<Void>> paymentCallback(
            @PathVariable PaymentMethod provider,
            @RequestHeader(value = "X-Signature", required = false) String signature,
            @Valid @RequestBody PaymentCallbackRequest request
    ) {
        String rawPayload = request.checkoutReference() + ":" + request.providerTxRef() + ":" + request.status();
        orderService.verifyPaymentCallback(provider, request.checkoutReference(), request.providerTxRef(), signature, rawPayload);
        return ResponseEntity.ok(ApiResponse.ok(null, "Payment verified"));
    }
}
