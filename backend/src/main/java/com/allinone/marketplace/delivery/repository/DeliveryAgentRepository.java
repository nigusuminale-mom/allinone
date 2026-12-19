package com.allinone.marketplace.delivery.repository;

import com.allinone.marketplace.delivery.domain.DeliveryAgent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface DeliveryAgentRepository extends JpaRepository<DeliveryAgent, UUID> {
    Optional<DeliveryAgent> findByUserEmailIgnoreCase(String email);
}
