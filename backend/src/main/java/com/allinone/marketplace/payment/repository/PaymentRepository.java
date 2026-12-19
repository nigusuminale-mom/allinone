package com.allinone.marketplace.payment.repository;

import com.allinone.marketplace.payment.domain.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    Optional<Payment> findByCheckoutId(UUID checkoutId);
    Optional<Payment> findByIdempotencyKey(String idempotencyKey);
}
