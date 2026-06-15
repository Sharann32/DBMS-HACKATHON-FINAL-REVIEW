package com.example.backend.service;

import com.example.backend.model.NotificationPreferences;
import com.example.backend.repository.NotificationPreferencesRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class NotificationPreferencesService {

    private final NotificationPreferencesRepository repository;
    private final UserRepository userRepository;

    public NotificationPreferencesService(NotificationPreferencesRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    public Optional<NotificationPreferences> getByUserId(Long userId) {
        return repository.findByUserId(userId);
    }

    @Transactional
    public NotificationPreferences update(Long userId, NotificationPreferences updated) {
        NotificationPreferences existing = repository.findByUserId(userId)
                .orElseGet(() -> {
                    NotificationPreferences prefs = new NotificationPreferences();
                    prefs.setUser(userRepository.findById(userId)
                            .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId)));
                    return prefs;
                });

        if (updated.getEmailNotifications() != null) {
            existing.setEmailNotifications(updated.getEmailNotifications());
        }
        if (updated.getPushNotifications() != null) {
            existing.setPushNotifications(updated.getPushNotifications());
        }
        if (updated.getSystemNotifications() != null) {
            existing.setSystemNotifications(updated.getSystemNotifications());
        }
        if (updated.getSoundNotifications() != null) {
            existing.setSoundNotifications(updated.getSoundNotifications());
        }

        return repository.save(existing);
    }
}
