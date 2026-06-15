package com.example.backend.service;

import com.example.backend.model.User;
import com.example.backend.model.UserSettings;
import com.example.backend.model.NotificationPreferences;
import com.example.backend.model.SecurityLog;
import com.example.backend.model.UserSession;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.UserSettingsRepository;
import com.example.backend.repository.NotificationPreferencesRepository;
import com.example.backend.repository.SecurityLogRepository;
import com.example.backend.repository.UserSessionRepository;
import com.example.backend.security.JwtUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UserAuthService {

    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final NotificationPreferencesRepository notificationPreferencesRepository;
    private final SecurityLogRepository securityLogRepository;
    private final UserSessionRepository userSessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    // We can remove HistoryClientService from here if it only tracks configuration.
    // Or we keep it and send security events. But the prompt says "History Service Tracks every setting modification. Tracks all admin modifications. Stores complete settings versions."
    // Let's remove AnalyticsClientService usage entirely from Auth.

    public UserAuthService(UserRepository userRepository,
                           UserSettingsRepository settingsRepository,
                           NotificationPreferencesRepository notificationPreferencesRepository,
                           SecurityLogRepository securityLogRepository,
                           UserSessionRepository userSessionRepository,
                           PasswordEncoder passwordEncoder,
                           JwtUtils jwtUtils) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.notificationPreferencesRepository = notificationPreferencesRepository;
        this.securityLogRepository = securityLogRepository;
        this.userSessionRepository = userSessionRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
    }

    @Transactional
    public User registerUser(String name, String email, String rawPassword) {
        User user = new User();
        user.setUsername(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole("ROLE_USER");
        User saved = userRepository.save(user);

        UserSettings settings = new UserSettings();
        settings.setUser(saved);
        settingsRepository.save(settings);

        NotificationPreferences notificationPrefs = new NotificationPreferences();
        notificationPrefs.setUser(saved);
        notificationPreferencesRepository.save(notificationPrefs);

        // Seed initial registration security log
        createSecurityLog(saved, "registration", "127.0.0.1", "System");

        return saved;
    }

    @Transactional
    public void createSecurityLog(User user, String eventType, String ipAddress, String userAgent) {
        SecurityLog log = new SecurityLog();
        log.setUser(user);
        log.setEventType(eventType);
        log.setIpAddress(maskIpAddress(ipAddress));
        log.setUserAgent(parseUserAgent(userAgent));
        securityLogRepository.save(log);

        // We are no longer pushing security events to Analytics Service.
        // Node.js now only acts as Configuration History.
    }

    @Transactional
    public void createUserSession(User user, String token, String deviceInfo) {
        UserSession session = new UserSession();
        session.setUser(user);
        session.setSessionToken(token);
        session.setDeviceInfo(parseUserAgent(deviceInfo));
        userSessionRepository.save(session);
    }

    private String maskIpAddress(String ip) {
        if (ip == null) return "Unknown";
        if (ip.contains(".")) {
            int lastDot = ip.lastIndexOf('.');
            if (lastDot > 0) return ip.substring(0, lastDot) + ".xxx";
        } else if (ip.contains(":")) {
            int lastColon = ip.lastIndexOf(':');
            if (lastColon > 0) return ip.substring(0, lastColon) + ":xxxx";
        }
        return ip;
    }

    private String parseUserAgent(String ua) {
        if (ua == null || ua.isEmpty()) return "Unknown Device";
        String browser = "Unknown Browser";
        String os = "Unknown OS";
        
        if (ua.contains("Edg/")) browser = "Edge";
        else if (ua.contains("Chrome/")) browser = "Chrome";
        else if (ua.contains("Firefox/")) browser = "Firefox";
        else if (ua.contains("Safari/") && !ua.contains("Chrome/")) browser = "Safari";
        
        if (ua.contains("Windows NT 10.0")) os = "Windows 10/11";
        else if (ua.contains("Mac OS X")) os = "macOS";
        else if (ua.contains("Linux")) os = "Linux";
        else if (ua.contains("Android")) os = "Android";
        else if (ua.contains("iPhone") || ua.contains("iPad")) os = "iOS";
        
        String device = ua.contains("Mobile") || ua.contains("Android") || ua.contains("iPhone") ? "Mobile" : "Desktop";
        return browser + " / " + os + " / " + device;
    }

    public Optional<User> authenticate(String email, String password, String ipAddress, String userAgent) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return Optional.empty();
        }

        User user = userOpt.get();

        // Check if user is locked out
        if (user.getLockoutTime() != null && user.getLockoutTime().isAfter(java.time.Instant.now())) {
            long secondsLeft = java.time.Duration.between(java.time.Instant.now(), user.getLockoutTime()).getSeconds();
            long minutesLeft = (secondsLeft + 59) / 60;
            throw new com.example.backend.exception.LockedException("Account is temporarily locked. Try again in " + minutesLeft + " minutes.");
        }

        // Verify password match
        if (passwordEncoder.matches(password, user.getPassword())) {
            // Success: reset tracking
            if (user.getFailedAttempts() > 0 || user.getLockoutTime() != null) {
                user.setFailedAttempts(0);
                user.setLockoutTime(null);
                userRepository.save(user);
            }
            return Optional.of(user);
        } else {
            // Failure: increment attempts
            int attempts = user.getFailedAttempts() + 1;
            user.setFailedAttempts(attempts);
            createSecurityLog(user, "login_failed", ipAddress, userAgent);
            if (attempts >= 5) {
                user.setLockoutTime(java.time.Instant.now().plus(15, java.time.temporal.ChronoUnit.MINUTES));
                createSecurityLog(user, "lockout", ipAddress, userAgent);
            }
            userRepository.save(user);
            return Optional.empty();
        }
    }

    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    public String generateJwt(User user) {
        return jwtUtils.generateToken(user.getId(), user.getEmail(), user.getRole());
    }
}
