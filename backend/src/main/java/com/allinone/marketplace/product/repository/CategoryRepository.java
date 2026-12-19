package com.allinone.marketplace.product.repository;

import com.allinone.marketplace.product.domain.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository extends JpaRepository<Category, UUID> {
    Optional<Category> findBySlugIgnoreCase(String slug);
}
