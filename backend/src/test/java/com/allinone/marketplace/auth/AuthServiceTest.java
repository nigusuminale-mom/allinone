package com.allinone.marketplace.auth;

import com.allinone.marketplace.auth.dto.AuthDtos.RegisterRequest;
import com.allinone.marketplace.auth.security.CustomUserDetailsService;
import com.allinone.marketplace.auth.security.JwtService;
import com.allinone.marketplace.auth.service.AuthService;
import com.allinone.marketplace.common.exception.BusinessRuleException;
import com.allinone.marketplace.user.domain.Role;
import com.allinone.marketplace.user.domain.RoleName;
import com.allinone.marketplace.user.domain.User;
import com.allinone.marketplace.user.repository.RoleRepository;
import com.allinone.marketplace.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private CustomUserDetailsService userDetailsService;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(4);
        jwtService = new JwtService("test-secret-key-for-unit-tests-only-32-chars", 900_000L, 604_800_000L);
        authService = new AuthService(
                userRepository,
                roleRepository,
                passwordEncoder,
                authenticationManager,
                userDetailsService,
                jwtService
        );
    }

    @Test
    void registerCustomerIssuesValidJwtTokens() {
        Role customerRole = new Role();
        customerRole.setName(RoleName.CUSTOMER);

        when(userRepository.existsByEmailIgnoreCase("dawit@example.com")).thenReturn(false);
        when(roleRepository.findByName(RoleName.CUSTOMER)).thenReturn(Optional.of(customerRole));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });

        UserDetails springUser = org.springframework.security.core.userdetails.User
                .withUsername("dawit@example.com")
                .password("hashed")
                .roles("CUSTOMER")
                .build();
        when(userDetailsService.loadUserByUsername("dawit@example.com")).thenReturn(springUser);

        var response = authService.register(new RegisterRequest(
                "Dawit Mekonnen",
                "dawit@example.com",
                "+251911234567",
                "StrongPass123",
                RoleName.CUSTOMER
        ));

        assertNotNull(response.accessToken());
        assertNotNull(response.refreshToken());
        assertEquals("Bearer", response.tokenType());
        assertEquals("dawit@example.com", jwtService.extractUsername(response.accessToken()));
        assertTrue(response.user().roles().contains("CUSTOMER"));
    }

    @Test
    void registerBlocksPrivilegeEscalationToSuperAdmin() {
        when(userRepository.existsByEmailIgnoreCase("attacker@example.com")).thenReturn(false);

        assertThrows(BusinessRuleException.class, () -> authService.register(new RegisterRequest(
                "Attacker",
                "attacker@example.com",
                null,
                "StrongPass123",
                RoleName.SUPER_ADMIN
        )));

        verify(userRepository, never()).save(any());
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("dup@example.com")).thenReturn(true);

        assertThrows(BusinessRuleException.class, () -> authService.register(new RegisterRequest(
                "Dup User",
                "dup@example.com",
                null,
                "StrongPass123",
                RoleName.CUSTOMER
        )));
    }
}
