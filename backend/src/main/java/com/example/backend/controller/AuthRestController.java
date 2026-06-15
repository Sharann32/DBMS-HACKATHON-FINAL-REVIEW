package com.example.backend.controller;

import com.example.backend.model.User;
import com.example.backend.service.UserAuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthRestController {

    private final UserAuthService authService;
    private final com.example.backend.service.RateLimitingService rateLimitingService;

    public AuthRestController(UserAuthService authService, com.example.backend.service.RateLimitingService rateLimitingService) {
        this.authService = authService;
        this.rateLimitingService = rateLimitingService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> payload, HttpServletRequest request) {
        String name = payload.get("name");
        String email = payload.get("email");
        String password = payload.get("password");

        if (name == null || email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "missing_fields"));
        }

        if (authService.emailExists(email)) {
            return ResponseEntity.badRequest().body(Map.of("error", "user_exists"));
        }

        User user = authService.registerUser(name, email, password);
        String token = authService.generateJwt(user);

        // Track session in database for immediate login after registration
        authService.createUserSession(user, token, request.getHeader("User-Agent"));

        // Record security log for registration with real client IP & User-Agent
        authService.createSecurityLog(user, "registration", request.getRemoteAddr(), request.getHeader("User-Agent"));

        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "token", token
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload, HttpServletRequest request) {
        String ipAddress = request.getRemoteAddr();
        if (rateLimitingService.isRateLimited(ipAddress)) {
            throw new com.example.backend.exception.RateLimitExceededException("Too many login attempts from this IP. Please try again in 1 minute.");
        }

        String email = payload.get("email");
        String password = payload.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "missing_fields"));
        }

        return authService.authenticate(email, password, ipAddress, request.getHeader("User-Agent"))
                .map(user -> {
                    String token = authService.generateJwt(user);
                    // Register session in DB
                    authService.createUserSession(user, token, request.getHeader("User-Agent"));
                    // Log login event
                    authService.createSecurityLog(user, "login", request.getRemoteAddr(), request.getHeader("User-Agent"));

                    return ResponseEntity.ok(Map.of(
                            "id", user.getId(),
                            "username", user.getUsername(),
                            "email", user.getEmail(),
                            "role", user.getRole(),
                            "token", token
                    ));
                })
                .orElseGet(() -> ResponseEntity.status(401).body(Map.of("error", "invalid_credentials")));
    }
}
