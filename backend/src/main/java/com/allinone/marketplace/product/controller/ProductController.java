package com.allinone.marketplace.product.controller;

import com.allinone.marketplace.common.api.ApiResponse;
import com.allinone.marketplace.product.dto.ProductDtos.CreateProductRequest;
import com.allinone.marketplace.product.dto.ProductDtos.ModerateProductRequest;
import com.allinone.marketplace.product.dto.ProductDtos.ProductResponse;
import com.allinone.marketplace.product.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<Page<ProductResponse>>> listActive(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                productService.listActiveProducts(PageRequest.of(page, Math.min(size, 100))),
                "Active marketplace products"
        ));
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getProduct(id), "Product details"));
    }

    @PostMapping("/seller/products")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<ApiResponse<ProductResponse>> create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateProductRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(productService.createProduct(principal.getUsername(), request), "Product created"));
    }

    @PatchMapping("/admin/products/{id}/moderate")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> moderate(
            @PathVariable UUID id,
            @Valid @RequestBody ModerateProductRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                productService.moderateProduct(id, request.status()),
                "Product status moderated"
        ));
    }
}
