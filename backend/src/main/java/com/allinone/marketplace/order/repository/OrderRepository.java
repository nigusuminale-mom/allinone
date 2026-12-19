package com.allinone.marketplace.order.repository;

import com.allinone.marketplace.order.domain.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {
    List<Order> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(String email);
    List<Order> findByBusinessIdOrderByCreatedAtDesc(UUID businessId);
    List<Order> findByCheckoutId(UUID checkoutId);
}
