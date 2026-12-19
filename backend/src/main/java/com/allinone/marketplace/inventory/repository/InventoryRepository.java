package com.allinone.marketplace.inventory.repository;

import com.allinone.marketplace.inventory.domain.Inventory;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

public interface InventoryRepository extends JpaRepository<Inventory, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM Inventory i WHERE i.productVariant.id = :variantId")
    Optional<Inventory> findByVariantIdForUpdate(UUID variantId);

    Optional<Inventory> findByProductVariantId(UUID variantId);
}
