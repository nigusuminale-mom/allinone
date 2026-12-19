package com.allinone.marketplace.admin.controller;

import com.allinone.marketplace.admin.domain.AuditLog;
import com.allinone.marketplace.admin.domain.PlatformSettings;
import com.allinone.marketplace.admin.repository.AuditLogRepository;
import com.allinone.marketplace.admin.repository.PlatformSettingsRepository;
import com.allinone.marketplace.common.api.ApiResponse;
import com.allinone.marketplace.common.exception.ResourceNotFoundException;
import com.allinone.marketplace.user.domain.UserStatus;
import com.allinone.marketplace.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class AdminController {

    private final AuditLogRepository auditLogRepository;
    private final PlatformSettingsRepository settingsRepository;
    private final UserRepository userRepository;

    public AdminController(
            AuditLogRepository auditLogRepository,
            PlatformSettingsRepository settingsRepository,
            UserRepository userRepository
    ) {
        this.auditLogRepository = auditLogRepository;
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
    }

    @PatchMapping("/admin/users/{userId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateUserStatus(
            @PathVariable UUID userId,
            @RequestParam UserStatus status
    ) {
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setStatus(status);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok(status.name(), "User status updated"));
    }

    @GetMapping("/super-admin/audit-logs")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Page<AuditLog>>> auditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, Math.min(size, 100))),
                "Platform audit logs"
        ));
    }

    @GetMapping("/super-admin/settings")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSettings>> getSettings() {
        PlatformSettings settings = settingsRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Platform settings not initialized"));
        return ResponseEntity.ok(ApiResponse.ok(settings, "Platform settings"));
    }

    @PutMapping("/super-admin/settings")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSettings>> updateSettings(@RequestBody PlatformSettings updated) {
        PlatformSettings settings = settingsRepository.findAll().stream().findFirst()
                .orElseGet(PlatformSettings::new);
        settings.setCurrency(updated.getCurrency());
        settings.setDefaultCommissionRate(updated.getDefaultCommissionRate());
        settings.setPlatformFeeRate(updated.getPlatformFeeRate());
        settings.setMinPlatformFee(updated.getMinPlatformFee());
        settings.setVatRate(updated.getVatRate());
        settings.setMaxCodAmount(updated.getMaxCodAmount());
        settings.setEnableTelebirr(updated.isEnableTelebirr());
        settings.setEnableCbeBirr(updated.isEnableCbeBirr());
        settings.setEnableCod(updated.isEnableCod());
        settings.setEnableCard(updated.isEnableCard());
        settings.setRequireOtpForDelivery(updated.isRequireOtpForDelivery());
        settings.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok(settingsRepository.save(settings), "Platform settings updated"));
    }
}
