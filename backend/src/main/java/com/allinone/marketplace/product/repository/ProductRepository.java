package com.allinone.marketplace.product.repository;

import com.allinone.marketplace.product.domain.Product;
import com.allinone.marketplace.product.domain.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {
    Page<Product> findByStatusAndIsVisibleTrue(ProductStatus status, Pageable pageable);
    List<Product> findByBusinessId(UUID businessId);
}
