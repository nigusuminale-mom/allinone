package com.allinone.marketplace.business.repository;

import com.allinone.marketplace.business.domain.SellerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface SellerProfileRepository extends JpaRepository<SellerProfile, UUID> {
    Optional<SellerProfile> findByUserEmailIgnoreCase(String email);
}
