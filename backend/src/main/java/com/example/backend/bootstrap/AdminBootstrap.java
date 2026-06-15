package com.example.backend.bootstrap;

import com.example.backend.model.User;
import com.example.backend.model.UserSettings;
import com.example.backend.model.NotificationPreferences;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.UserSettingsRepository;
import com.example.backend.repository.NotificationPreferencesRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminBootstrap {

    @Bean
    public CommandLineRunner ensureAdmin(UserRepository repo, 
                                         UserSettingsRepository settingsRepo, 
                                         NotificationPreferencesRepository notificationPrefsRepo, 
                                         PasswordEncoder encoder) {
        return args -> {
            String adminEmail = "admin@gmail.com";
            repo.findByEmail(adminEmail).orElseGet(() -> {
                User u = new User();
                u.setEmail(adminEmail);
                u.setUsername("admin");
                u.setPassword(encoder.encode("admin123"));
                u.setRole("ROLE_ADMIN");
                User saved = repo.save(u);

                UserSettings s = new UserSettings();
                s.setUser(saved);
                settingsRepo.save(s);

                NotificationPreferences np = new NotificationPreferences();
                np.setUser(saved);
                notificationPrefsRepo.save(np);

                return saved;
            });
        };
    }
}
