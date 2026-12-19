package com.allinone.marketplace.delivery.controller;

import com.allinone.marketplace.common.api.ApiResponse;
import com.allinone.marketplace.delivery.domain.DeliveryAssignment;
import com.allinone.marketplace.delivery.service.DeliveryService;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/delivery")
@PreAuthorize("hasRole('DELIVERY_AGENT')")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    public record VerifyOtpRequest(
            @NotBlank @Pattern(regexp = "^\\d{6}$", message = "OTP must be 6 digits") String otp
    ) {}

    @GetMapping("/assignments")
    public ResponseEntity<ApiResponse<List<DeliveryAssignment>>> myAssignments(
            @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(deliveryService.listForAgent(principal.getUsername()), "Assigned deliveries"));
    }

    @PostMapping("/assignments/{id}/verify-otp")
    public ResponseEntity<ApiResponse<String>> verifyOtp(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody VerifyOtpRequest request
    ) {
        deliveryService.confirmDeliveryWithOtp(id, principal.getUsername(), request.otp());
        return ResponseEntity.ok(ApiResponse.ok("DELIVERED", "Delivery confirmed with OTP"));
    }
}
