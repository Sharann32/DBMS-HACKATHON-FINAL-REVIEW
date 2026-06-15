package com.example.backend.service;

import com.example.backend.model.UserSettings;
import com.example.backend.repository.UserSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UserSettingsService {

    private final UserSettingsRepository settingsRepository;

    public UserSettingsService(UserSettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    public Optional<UserSettings> getSettingsByUserId(Long userId) {
        return settingsRepository.findByUserId(userId);
    }

    @Transactional
    public UserSettings updateSettings(Long userId, UserSettings updatedSettings) {
        UserSettings existingSettings = settingsRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Settings not found for user " + userId));

        if (updatedSettings.getTheme() != null) existingSettings.setTheme(updatedSettings.getTheme());
        if (updatedSettings.getLanguage() != null) existingSettings.setLanguage(updatedSettings.getLanguage());
        if (updatedSettings.getAccent() != null) existingSettings.setAccent(updatedSettings.getAccent());
        if (updatedSettings.getDateFormat() != null) existingSettings.setDateFormat(updatedSettings.getDateFormat());
        if (updatedSettings.getTimeFormat() != null) existingSettings.setTimeFormat(updatedSettings.getTimeFormat());
        if (updatedSettings.getFontSize() != null) existingSettings.setFontSize(updatedSettings.getFontSize());
        if (updatedSettings.getDensity() != null) existingSettings.setDensity(updatedSettings.getDensity());
        if (updatedSettings.getPrivateAccount() != null) existingSettings.setPrivateAccount(updatedSettings.getPrivateAccount());
        if (updatedSettings.getShowEmail() != null) existingSettings.setShowEmail(updatedSettings.getShowEmail());
        if (updatedSettings.getActivity() != null) existingSettings.setActivity(updatedSettings.getActivity());
        if (updatedSettings.getDataSharing() != null) existingSettings.setDataSharing(updatedSettings.getDataSharing());
        if (updatedSettings.getSecurityAlerts() != null) existingSettings.setSecurityAlerts(updatedSettings.getSecurityAlerts());
        if (updatedSettings.getDeviceSessions() != null) existingSettings.setDeviceSessions(updatedSettings.getDeviceSessions());
        if (updatedSettings.getAutoSave() != null) existingSettings.setAutoSave(updatedSettings.getAutoSave());
        if (updatedSettings.getPerformanceMode() != null) existingSettings.setPerformanceMode(updatedSettings.getPerformanceMode());

        return settingsRepository.save(existingSettings);
    }
}
