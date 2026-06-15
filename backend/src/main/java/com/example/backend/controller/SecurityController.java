package com.example.backend.controller;

import com.example.backend.model.SecurityLog;
import com.example.backend.model.UserSession;
import com.example.backend.repository.SecurityLogRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.UserSessionRepository;
import com.example.backend.service.UserAuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/security")
public class SecurityController {

    private final SecurityLogRepository securityLogRepository;
    private final UserSessionRepository userSessionRepository;
    private final UserRepository userRepository;
    private final UserAuthService authService;

    public SecurityController(SecurityLogRepository securityLogRepository,
                              UserSessionRepository userSessionRepository,
                              UserRepository userRepository,
                              UserAuthService authService) {
        this.securityLogRepository = securityLogRepository;
        this.userSessionRepository = userSessionRepository;
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @GetMapping("/users/{id}/sessions")
    @PreAuthorize("#id == principal.id or hasRole('ADMIN')")
    public ResponseEntity<List<UserSession>> getUserSessions(@PathVariable Long id) {
        return ResponseEntity.ok(userSessionRepository.findByUserIdOrderByCreatedAtDesc(id));
    }

    @DeleteMapping("/users/{id}/sessions/{sessionId}")
    @PreAuthorize("#id == principal.id or hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> revokeSession(@PathVariable Long id, @PathVariable Long sessionId, HttpServletRequest request) {
        Optional<UserSession> session = userSessionRepository.findById(sessionId);
        if (session.isEmpty() || !session.get().getUser().getId().equals(id)) {
            return ResponseEntity.notFound().build();
        }
        
        userSessionRepository.delete(session.get());
        
        // Log revocation
        authService.createSecurityLog(session.get().getUser(), "session_revoked", request.getRemoteAddr(), request.getHeader("User-Agent"));

        return ResponseEntity.ok().build();
    }

    @GetMapping("/users/{id}/logs")
    @PreAuthorize("#id == principal.id or hasRole('ADMIN')")
    public ResponseEntity<List<SecurityLog>> getUserSecurityLogs(@PathVariable Long id) {
        return ResponseEntity.ok(securityLogRepository.findByUserIdOrderByCreatedAtDesc(id));
    }
}
