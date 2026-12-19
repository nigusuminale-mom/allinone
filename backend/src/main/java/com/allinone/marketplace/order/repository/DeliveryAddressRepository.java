package com.allinone.marketplace.order.repository;

import com.allinone.marketplace.order.domain.DeliveryAddress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DeliveryAddressRepository extends JpaRepository<DeliveryAddress, UUID> {
    List<DeliveryAddress> findByUserEmailIgnoreCase(String email);
}
