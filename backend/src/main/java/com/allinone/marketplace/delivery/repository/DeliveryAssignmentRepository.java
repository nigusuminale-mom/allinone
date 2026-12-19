package com.allinone.marketplace.delivery.repository;

import com.allinone.marketplace.delivery.domain.DeliveryAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, UUID> {
    List<DeliveryAssignment> findByDeliveryAgentUserEmailIgnoreCase(String email);
}
