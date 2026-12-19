package com.allinone.marketplace.business.repository;

import com.allinone.marketplace.business.domain.Business;
import com.allinone.marketplace.business.domain.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface BusinessRepository extends JpaRepository<Business, UUID> {
    List<Business> findByVerificationStatus(VerificationStatus status);
    List<Business> findBySellerProfileUserEmailIgnoreCase(String email);
    boolean existsBySlug(String slug);
}
