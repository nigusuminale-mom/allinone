package com.allinone.marketplace.business.repository;

import com.allinone.marketplace.business.domain.BusinessCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BusinessCategoryRepository extends JpaRepository<BusinessCategory, UUID> {
    Optional<BusinessCategory> findByCodeIgnoreCase(String code);
}
