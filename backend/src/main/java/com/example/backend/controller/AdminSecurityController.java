package com.example.backend.controller;

import com.example.backend.repository.SecurityLogRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.UserSessionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/security")
@PreAuthorize("hasRole('ADMIN')")
public class AdminSecurityController {

    private final SecurityLogRepository securityLogRepository;
    private final UserSessionRepository userSessionRepository;
    private final UserRepository userRepository;

    public AdminSecurityController(SecurityLogRepository securityLogRepository,
                                   UserSessionRepository userSessionRepository,
                                   UserRepository userRepository) {
        this.securityLogRepository = securityLogRepository;
        this.userSessionRepository = userSessionRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/metrics")
    public ResponseEntity<?> getSecurityMetrics() {
        long activeSessions = userSessionRepository.count();
        long failedLogins = securityLogRepository.countByEventType("login_failed");
        long successfulLogins = securityLogRepository.countByEventType("login");
        long passwordChanges = securityLogRepository.countByEventType("password_change");
        
        long lockedAccounts = userRepository.findAll().stream()
                .filter(u -> u.getLockoutTime() != null && u.getLockoutTime().isAfter(Instant.now()))
                .count();

        // Avoid division by zero
        long totalAttempts = successfulLogins + failedLogins;
        double successRate = totalAttempts == 0 ? 100.0 : ((double) successfulLogins / totalAttempts) * 100.0;

        return ResponseEntity.ok(Map.of(
                "activeSessions", activeSessions,
                "failedLogins", failedLogins,
                "successfulLogins", successfulLogins,
                "lockedAccounts", lockedAccounts,
                "passwordChanges", passwordChanges,
                "loginSuccessRate", Math.round(successRate * 10.0) / 10.0
        ));
    }
}
