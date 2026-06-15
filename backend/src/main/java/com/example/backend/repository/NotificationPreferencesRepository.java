package com.example.backend.repository;

import com.example.backend.model.NotificationPreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NotificationPreferencesRepository extends JpaRepository<NotificationPreferences, Long> {
    Optional<NotificationPreferences> findByUserId(Long userId);
    void deleteByUserId(Long userId);
}
