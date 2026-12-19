package com.allinone.marketplace.auth.service;

import com.allinone.marketplace.auth.dto.AuthDtos.AuthResponse;
import com.allinone.marketplace.auth.dto.AuthDtos.LoginRequest;
import com.allinone.marketplace.auth.dto.AuthDtos.RefreshTokenRequest;
import com.allinone.marketplace.auth.dto.AuthDtos.RegisterRequest;
import com.allinone.marketplace.auth.dto.AuthDtos.UserSummary;
import com.allinone.marketplace.auth.security.CustomUserDetailsService;
import com.allinone.marketplace.auth.security.JwtService;
import com.allinone.marketplace.common.exception.BusinessRuleException;
import com.allinone.marketplace.common.exception.ResourceNotFoundException;
import com.allinone.marketplace.user.domain.Role;
import com.allinone.marketplace.user.domain.RoleName;
import com.allinone.marketplace.user.domain.User;
import com.allinone.marketplace.user.domain.UserStatus;
import com.allinone.marketplace.user.repository.RoleRepository;
import com.allinone.marketplace.user.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private static final Set<RoleName> SELF_REGISTERABLE_ROLES = Set.of(
            RoleName.CUSTOMER,
            RoleName.SELLER,
            RoleName.DELIVERY_AGENT
    );

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new BusinessRuleException("Email is already registered");
        }

        RoleName requestedRole = request.role() != null ? request.role() : RoleName.CUSTOMER;
        if (!SELF_REGISTERABLE_ROLES.contains(requestedRole)) {
            throw new BusinessRuleException("Self-registration is not allowed for role: " + requestedRole);
        }

        Role role = roleRepository.findByName(requestedRole)
                .orElseThrow(() -> new ResourceNotFoundException("Role not configured: " + requestedRole));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPhone(request.phone());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setStatus(UserStatus.ACTIVE);
        user.getRoles().add(role);

        User saved = userRepository.save(user);
        UserDetails userDetails = userDetailsService.loadUserByUsername(saved.getEmail());

        return toAuthResponse(saved, userDetails);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        return toAuthResponse(user, userDetails);
    }

    public AuthResponse refresh(RefreshTokenRequest request) {
        String email = jwtService.extractUsername(request.refreshToken());
        if (!"refresh".equals(jwtService.extractTokenType(request.refreshToken()))) {
            throw new BusinessRuleException("Invalid refresh token type");
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        if (!jwtService.isTokenValid(request.refreshToken(), userDetails)) {
            throw new BusinessRuleException("Refresh token expired or invalid");
        }

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return toAuthResponse(user, userDetails);
    }

    public UserSummary getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toSummary(user);
    }

    private AuthResponse toAuthResponse(User user, UserDetails userDetails) {
        return new AuthResponse(
                jwtService.generateAccessToken(userDetails),
                jwtService.generateRefreshToken(userDetails),
                "Bearer",
                toSummary(user)
        );
    }

    private UserSummary toSummary(User user) {
        Set<String> roleNames = user.getRoles().stream()
                .map(r -> r.getName().name())
                .collect(Collectors.toSet());
        return new UserSummary(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                roleNames
        );
    }
}
