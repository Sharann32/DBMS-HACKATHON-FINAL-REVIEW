package com.example.backend.controller;

import com.example.backend.model.SecurityLog;
import com.example.backend.model.User;
import com.example.backend.repository.ConfigurationGroupRepository;
import com.example.backend.repository.SecurityLogRepository;
import com.example.backend.repository.SettingRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final SettingRepository settingRepository;
    private final ConfigurationGroupRepository configurationGroupRepository;
    private final SecurityLogRepository securityLogRepository;

    public AdminController(UserRepository userRepository,
                           SettingRepository settingRepository,
                           ConfigurationGroupRepository configurationGroupRepository,
                           SecurityLogRepository securityLogRepository) {
        this.userRepository = userRepository;
        this.settingRepository = settingRepository;
        this.configurationGroupRepository = configurationGroupRepository;
        this.securityLogRepository = securityLogRepository;
    }

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers(@RequestParam(value = "q", required = false) String q) {
        List<User> all = userRepository.findAll();
        Stream<User> stream = all.stream();
        if (q != null && !q.isBlank()) {
            String qq = q.toLowerCase();
            stream = stream.filter(u -> (u.getEmail() != null && u.getEmail().toLowerCase().contains(qq))
                    || (u.getUsername() != null && u.getUsername().toLowerCase().contains(qq)));
        }

        return stream.map(u -> {
            Map<String,Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("username", u.getUsername());
            m.put("email", u.getEmail());
            m.put("role", u.getRole());
            m.put("createdAt", u.getCreatedAt());
            return m;
        }).collect(Collectors.toList());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) return ResponseEntity.notFound().build();
        userRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> changeRole(@PathVariable Long id, @RequestBody Map<String,String> body) {
        Optional<User> uo = userRepository.findById(id);
        if (uo.isEmpty()) return ResponseEntity.notFound().build();
        User u = uo.get();
        String role = body.get("role");
        if (role == null || !(role.equals("ROLE_ADMIN") || role.equals("ROLE_USER"))) {
            return ResponseEntity.badRequest().body(Map.of("error","invalid role"));
        }

        // Guards only apply to an actual demotion (ROLE_ADMIN -> ROLE_USER)
        boolean isDemotion = "ROLE_ADMIN".equals(u.getRole()) && "ROLE_USER".equals(role);
        if (isDemotion) {
            // Identify the currently authenticated admin performing this change
            org.springframework.security.core.Authentication auth =
                    org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            Long currentUserId = null;
            if (auth != null && auth.getPrincipal() instanceof com.example.backend.security.AppUserDetails) {
                currentUserId = ((com.example.backend.security.AppUserDetails) auth.getPrincipal()).getId();
            }

            // Self-demotion protection
            if (currentUserId != null && currentUserId.equals(u.getId())) {
                return ResponseEntity.badRequest().body(Map.of("error", "You cannot remove your own administrator privileges."));
            }

            // Last-admin protection
            if (userRepository.countByRole("ROLE_ADMIN") <= 1) {
                return ResponseEntity.badRequest().body(Map.of("error", "At least one administrator account must remain."));
            }
        }

        u.setRole(role);
        userRepository.save(u);
        return ResponseEntity.ok(Map.of("id", u.getId(), "role", u.getRole()));
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalUsers", userRepository.count());
        map.put("totalSettings", settingRepository.count());
        map.put("totalConfigurationGroups", configurationGroupRepository.count());
        // count login events if available, otherwise total logs
        long logins = securityLogRepository.countByEventType("login");
        if (logins == 0) logins = securityLogRepository.count();
        map.put("totalLogins", logins);
        return map;
    }

    @GetMapping("/activity")
public List<Map<String, Object>> activity(
        @RequestParam(value = "limit", defaultValue = "20") int limit) {

    List<SecurityLog> logs = securityLogRepository.findTop20ByOrderByCreatedAtDesc();

    return logs.stream()
            .limit(limit)
            .map(l -> {
                Map<String, Object> m = new HashMap<>();
                m.put("id", l.getId());
                m.put("userEmail",
                        l.getUser() != null ? l.getUser().getEmail() : "");
                m.put("eventType", l.getEventType());
                m.put("ipAddress", l.getIpAddress());
                m.put("userAgent", l.getUserAgent());
                m.put("createdAt", l.getCreatedAt());
                return m;
            })
            .collect(Collectors.toList());
}
    }

