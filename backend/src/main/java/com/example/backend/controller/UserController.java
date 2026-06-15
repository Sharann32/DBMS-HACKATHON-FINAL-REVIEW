package com.example.backend.controller;

import com.example.backend.model.User;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.UserSessionRepository;
import com.example.backend.service.UserAuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import jakarta.servlet.http.HttpServletRequest;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final UserSessionRepository userSessionRepository;
    private final UserAuthService authService;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserRepository userRepository,
                          UserSessionRepository userSessionRepository,
                          UserAuthService authService,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.userSessionRepository = userSessionRepository;
        this.authService = authService;
        this.passwordEncoder = passwordEncoder;
    }

    @PutMapping("/{id}/password")
    @PreAuthorize("#id == principal.id or hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> changePassword(@PathVariable Long id, @RequestBody Map<String, String> payload, HttpServletRequest request) {
        String newPassword = payload.get("password");
        if (newPassword == null || newPassword.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 8 characters"));
        }

        Optional<User> uo = userRepository.findById(id);
        if (uo.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = uo.get();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Delete all active user sessions to force re-login on all devices
        userSessionRepository.deleteByUserId(id);

        // Log password change event
        authService.createSecurityLog(user, "password_change", request.getRemoteAddr(), request.getHeader("User-Agent"));

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/sessions")
    @PreAuthorize("#id == principal.id or hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> logoutAllSessions(@PathVariable Long id, HttpServletRequest request) {
        Optional<User> uo = userRepository.findById(id);
        if (uo.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = uo.get();
        // Delete all active sessions
        userSessionRepository.deleteByUserId(id);

        // Log logout all sessions event
        authService.createSecurityLog(user, "logout_all_sessions", request.getRemoteAddr(), request.getHeader("User-Agent"));

        return ResponseEntity.ok().build();
    }
}
