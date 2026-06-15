package com.example.backend.controller;

import com.example.backend.model.NotificationPreferences;
import com.example.backend.service.NotificationPreferencesService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users/{userId}/notifications")
public class NotificationPreferencesRestController {

    private final NotificationPreferencesService service;

    public NotificationPreferencesRestController(NotificationPreferencesService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("#userId == principal.id or hasRole('ADMIN')")
    public ResponseEntity<?> getNotifications(@PathVariable Long userId) {
        return service.getByUserId(userId)
                .map(prefs -> ResponseEntity.ok(Map.of(
                        "emailNotifications", prefs.getEmailNotifications(),
                        "pushNotifications", prefs.getPushNotifications(),
                        "systemNotifications", prefs.getSystemNotifications(),
                        "soundNotifications", prefs.getSoundNotifications()
                )))
                .orElseGet(() -> ResponseEntity.ok(Map.of(
                        "emailNotifications", true,
                        "pushNotifications", false,
                        "systemNotifications", true,
                        "soundNotifications", true
                )));
    }

    @PutMapping
    @PreAuthorize("#userId == principal.id or hasRole('ADMIN')")
    public ResponseEntity<?> updateNotifications(@PathVariable Long userId, @RequestBody Map<String, Boolean> payload) {
        NotificationPreferences prefs = new NotificationPreferences();
        prefs.setEmailNotifications(payload.get("emailNotifications"));
        prefs.setPushNotifications(payload.get("pushNotifications"));
        prefs.setSystemNotifications(payload.get("systemNotifications"));
        prefs.setSoundNotifications(payload.get("soundNotifications"));

        NotificationPreferences updated = service.update(userId, prefs);
        return ResponseEntity.ok(Map.of(
                "emailNotifications", updated.getEmailNotifications(),
                "pushNotifications", updated.getPushNotifications(),
                "systemNotifications", updated.getSystemNotifications(),
                "soundNotifications", updated.getSoundNotifications()
        ));
    }
}
