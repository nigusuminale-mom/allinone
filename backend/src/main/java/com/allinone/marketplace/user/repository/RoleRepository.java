package com.allinone.marketplace.user.repository;

import com.allinone.marketplace.user.domain.Role;
import com.allinone.marketplace.user.domain.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface RoleRepository extends JpaRepository<Role, UUID> {
    Optional<Role> findByName(RoleName name);
}
