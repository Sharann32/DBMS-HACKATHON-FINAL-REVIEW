package com.example.backend.controller;

import com.example.backend.model.UserSettings;
import com.example.backend.service.UserSettingsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/users/{userId}/settings")
public class UserSettingsRestController {

    private final UserSettingsService settingsService;
    private final com.example.backend.service.HistoryClientService historyClientService;

    public UserSettingsRestController(UserSettingsService settingsService, com.example.backend.service.HistoryClientService historyClientService) {
        this.settingsService = settingsService;
        this.historyClientService = historyClientService;
    }

    @GetMapping
    @PreAuthorize("#userId == principal.id or hasRole('ADMIN')")
    public ResponseEntity<?> getUserSettings(@PathVariable Long userId) {
        return settingsService.getSettingsByUserId(userId)
                .map(settings -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("theme", settings.getTheme() != null ? settings.getTheme() : "Light");
                    map.put("language", settings.getLanguage() != null ? settings.getLanguage() : "English");
                    map.put("accent", settings.getAccent() != null ? settings.getAccent() : "#2563eb");
                    map.put("dateFormat", settings.getDateFormat() != null ? settings.getDateFormat() : "MM/DD/YYYY");
                    map.put("timeFormat", settings.getTimeFormat() != null ? settings.getTimeFormat() : "12h");
                    map.put("fontSize", settings.getFontSize() != null ? settings.getFontSize() : "medium");
                    map.put("density", settings.getDensity() != null ? settings.getDensity() : "comfortable");
                    map.put("privateAccount", settings.getPrivateAccount() != null ? settings.getPrivateAccount() : false);
                    map.put("showEmail", settings.getShowEmail() != null ? settings.getShowEmail() : false);
                    map.put("activity", settings.getActivity() != null ? settings.getActivity() : false);
                    map.put("dataSharing", settings.getDataSharing() != null ? settings.getDataSharing() : false);
                    map.put("securityAlerts", settings.getSecurityAlerts() != null ? settings.getSecurityAlerts() : true);
                    map.put("deviceSessions", settings.getDeviceSessions() != null ? settings.getDeviceSessions() : true);
                    map.put("autoSave", settings.getAutoSave() != null ? settings.getAutoSave() : true);
                    map.put("performanceMode", settings.getPerformanceMode() != null ? settings.getPerformanceMode() : false);
                    return ResponseEntity.ok(map);
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping
    @PreAuthorize("#userId == principal.id or hasRole('ADMIN')")
    public ResponseEntity<?> updateUserSettings(@PathVariable Long userId, @RequestBody Map<String, Object> payload) {
        UserSettings currentSettings = settingsService.getSettingsByUserId(userId).orElse(new UserSettings());
        
        // Cache old values for history tracking
        Map<String, Object> oldValues = new HashMap<>();
        oldValues.put("theme", currentSettings.getTheme());
        oldValues.put("language", currentSettings.getLanguage());
        oldValues.put("accent", currentSettings.getAccent());
        oldValues.put("dateFormat", currentSettings.getDateFormat());
        oldValues.put("timeFormat", currentSettings.getTimeFormat());
        oldValues.put("fontSize", currentSettings.getFontSize());
        oldValues.put("density", currentSettings.getDensity());
        oldValues.put("privateAccount", currentSettings.getPrivateAccount());
        oldValues.put("showEmail", currentSettings.getShowEmail());
        oldValues.put("activity", currentSettings.getActivity());
        oldValues.put("dataSharing", currentSettings.getDataSharing());
        oldValues.put("securityAlerts", currentSettings.getSecurityAlerts());
        oldValues.put("deviceSessions", currentSettings.getDeviceSessions());
        oldValues.put("autoSave", currentSettings.getAutoSave());
        oldValues.put("performanceMode", currentSettings.getPerformanceMode());

        UserSettings settings = new UserSettings();
        if (payload.containsKey("theme")) settings.setTheme((String) payload.get("theme"));
        if (payload.containsKey("language")) settings.setLanguage((String) payload.get("language"));
        if (payload.containsKey("accent")) settings.setAccent((String) payload.get("accent"));
        if (payload.containsKey("dateFormat")) settings.setDateFormat((String) payload.get("dateFormat"));
        if (payload.containsKey("timeFormat")) settings.setTimeFormat((String) payload.get("timeFormat"));
        if (payload.containsKey("fontSize")) settings.setFontSize((String) payload.get("fontSize"));
        if (payload.containsKey("density")) settings.setDensity((String) payload.get("density"));
        if (payload.containsKey("privateAccount")) settings.setPrivateAccount((Boolean) payload.get("privateAccount"));
        if (payload.containsKey("showEmail")) settings.setShowEmail((Boolean) payload.get("showEmail"));
        if (payload.containsKey("activity")) settings.setActivity((Boolean) payload.get("activity"));
        if (payload.containsKey("dataSharing")) settings.setDataSharing((Boolean) payload.get("dataSharing"));
        if (payload.containsKey("securityAlerts")) settings.setSecurityAlerts((Boolean) payload.get("securityAlerts"));
        if (payload.containsKey("deviceSessions")) settings.setDeviceSessions((Boolean) payload.get("deviceSessions"));
        if (payload.containsKey("autoSave")) settings.setAutoSave((Boolean) payload.get("autoSave"));
        if (payload.containsKey("performanceMode")) settings.setPerformanceMode((Boolean) payload.get("performanceMode"));

        UserSettings updated = settingsService.updateSettings(userId, settings);

        // Push configuration_history event.
        // Only record genuinely-changed, tracked settings so the history timeline
        // captures the real oldValue -> newValue transition (no null/no-op noise).
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        for (Map.Entry<String, Object> entry : payload.entrySet()) {
            String key = entry.getKey();
            // Skip unknown keys that are not tracked settings fields
            if (!oldValues.containsKey(key)) continue;
            Object oldValue = oldValues.get(key);
            Object newValue = entry.getValue();
            // Skip unchanged values so the timeline only reflects real changes
            if (java.util.Objects.equals(oldValue, newValue)) continue;

            historyClientService.pushSettingHistory(userId, key, oldValue, newValue);
            // If the person making the change is an admin, push an audit record
            if (isAdmin) {
                com.example.backend.security.AppUserDetails userDetails = (com.example.backend.security.AppUserDetails) auth.getPrincipal();
                historyClientService.pushAudit(userDetails.getId(), key, oldValue, newValue);
            }
        }

        return ResponseEntity.ok(updated);
    }
}
