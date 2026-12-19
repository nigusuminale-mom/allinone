package com.allinone.marketplace.business.controller;

import com.allinone.marketplace.business.dto.BusinessDtos.BusinessResponse;
import com.allinone.marketplace.business.dto.BusinessDtos.CreateBusinessRequest;
import com.allinone.marketplace.business.dto.BusinessDtos.VerifyBusinessRequest;
import com.allinone.marketplace.business.service.BusinessService;
import com.allinone.marketplace.common.api.ApiResponse;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class BusinessController {

    private final BusinessService businessService;

    public BusinessController(BusinessService businessService) {
        this.businessService = businessService;
    }

    @GetMapping("/businesses")
    public ResponseEntity<ApiResponse<List<BusinessResponse>>> listVerified() {
        return ResponseEntity.ok(ApiResponse.ok(businessService.listVerifiedBusinesses(), "Verified businesses"));
    }

    @GetMapping("/businesses/{id}")
    public ResponseEntity<ApiResponse<BusinessResponse>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(businessService.getBusiness(id), "Business details"));
    }

    @GetMapping("/seller/businesses")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<ApiResponse<List<BusinessResponse>>> myBusinesses(
            @AuthenticationPrincipal UserDetails principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                businessService.listSellerBusinesses(principal.getUsername()),
                "Seller businesses"
        ));
    }

    @PostMapping("/seller/businesses")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<ApiResponse<BusinessResponse>> create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateBusinessRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(businessService.registerBusiness(principal.getUsername(), request), "Business registered for verification"));
    }

    @PatchMapping("/admin/businesses/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<BusinessResponse>> verify(
            @PathVariable UUID id,
            @Valid @RequestBody VerifyBusinessRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                businessService.verifyBusiness(id, request.status()),
                "Business verification status updated"
        ));
    }
}
