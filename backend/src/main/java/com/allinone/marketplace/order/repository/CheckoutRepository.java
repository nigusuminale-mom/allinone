package com.allinone.marketplace.order.repository;

import com.allinone.marketplace.order.domain.Checkout;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CheckoutRepository extends JpaRepository<Checkout, UUID> {
    Optional<Checkout> findByIdempotencyKey(String idempotencyKey);
    Optional<Checkout> findByCheckoutReference(String checkoutReference);
}
