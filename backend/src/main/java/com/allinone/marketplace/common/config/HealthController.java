package com.allinone.marketplace.common.config;

import com.allinone.marketplace.common.api.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    @GetMapping
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(
                Map.of(
                        "service", "all-in-one-marketplace",
                        "status", "UP"
                ),
                "Marketplace backend is operational"
        );
    }
}
