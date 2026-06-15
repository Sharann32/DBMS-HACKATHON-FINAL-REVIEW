# Backend Changes (Spring Boot) — Draft

This file contains the recommended backend changes required to support the new settings features, role-based admin, and persistence in PostgreSQL. The frontend changes made are optimistic/offline-first and will call the endpoints below when available.

---vice/controller classes for DB entities.

Read repository

Read UserSessionRepository.java

Inspecting backend build files and security classes for syntax and dependency issues.

Reviewing the backend pom.xml and security classes before patching the remaining Spring Boot issues.

Read controller

Read WebSecurityConfig.java

I found legacy controller files that could conflict with the new endpoints, so I’ll disable those mappings and normalize the backend config.

Read AuthController.java

I’ve confirmed the backend has duplicate legacy controllers (AuthController, SettingsController) that need cleanup. Next I’ll remove or disable those so the JWT-enabled AuthRestController / UserSettingsRestController pair becomes the authoritative API.

## 1) Database Migrations (Flyway) — V1__create_users_and_settings.sql

```sql
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(100),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'ROLE_USER',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- User settings (one-to-one)
CREATE TABLE IF NOT EXISTS user_settings (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  theme VARCHAR(50) DEFAULT 'Light',
  language VARCHAR(50) DEFAULT 'English',
  accent VARCHAR(20) DEFAULT '#2563eb',
  date_format VARCHAR(50) DEFAULT 'MM/DD/YYYY',
  font_size VARCHAR(20) DEFAULT 'medium',
  density VARCHAR(20) DEFAULT 'comfortable',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Notification preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_notifications BOOLEAN DEFAULT true,
  push_notifications BOOLEAN DEFAULT false,
  system_notifications BOOLEAN DEFAULT true,
  sound_notifications BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Security logs
CREATE TABLE IF NOT EXISTS security_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  event_type VARCHAR(100),
  ip_address VARCHAR(100),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- User sessions
CREATE TABLE IF NOT EXISTS user_sessions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  session_token VARCHAR(512),
  device_info VARCHAR(255),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);
CREATE INDEX idx_notification_user_id ON notification_preferences(user_id);
CREATE INDEX idx_security_logs_user_id ON security_logs(user_id);
```

---

## 2) Spring Boot: User entity and repository (samples)

User.java (Lombok shown for brevity):

```java
@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    private String role; // ROLE_ADMIN or ROLE_USER

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    // getters/setters
}
```

UserRepository.java

```java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}
```

---

## 3) Admin bootstrap on startup

Add a CommandLineRunner bean to ensure the predefined admin account exists (hash with BCrypt):

```java
@Bean
public CommandLineRunner ensureAdmin(UserRepository repo, PasswordEncoder encoder) {
  return args -> {
    String adminEmail = "admin@gmail.com";
    repo.findByEmail(adminEmail).orElseGet(() -> {
      User u = new User();
      u.setEmail(adminEmail);
      u.setUsername("admin");
      u.setPassword(encoder.encode("admin123"));
      u.setRole("ROLE_ADMIN");
      return repo.save(u);
    });
  };
}
```

Ensure `PasswordEncoder` bean exists:

```java
@Bean
public PasswordEncoder passwordEncoder() {
  return new BCryptPasswordEncoder();
}
```

---

## 4) Settings REST API (sample)

Controller endpoints (secure them using Spring Security):

- GET /api/users/{id}/settings
- PUT /api/users/{id}/settings

Sample controller:

```java
@RestController
@RequestMapping("/api/users/{id}/settings")
public class SettingsController {
  private final UserSettingsService svc;

  @GetMapping
  public ResponseEntity<UserSettingsDto> get(@PathVariable Long id, Principal p) { ... }

  @PutMapping
  public ResponseEntity<?> update(@PathVariable Long id, @RequestBody UserSettingsDto dto, Principal p) { ... }
}
```

---

## 5) Security & Roles

- Configure Spring Security to map roles `ROLE_ADMIN` and `ROLE_USER`.
- Ensure login endpoints remain unchanged. Existing registration should continue to assign `ROLE_USER`.
- Protect admin-only endpoints with `hasRole('ADMIN')`.

---

## 6) Notes on real-time updates

- Frontend currently writes to `localStorage` and tries `PUT /api/users/{id}/settings` when `user.id` exists.
- To enable full real-time multi-device sync, implement WebSocket/STOMP updates or a server-sent events endpoint.

---

## 7) Migration & verification

- Add above SQL as a Flyway migration (resources/db/migration/V1__create_users_and_settings.sql).
- Start app and confirm admin account created in `users` table.
- Test login for admin using `admin@gmail.com` / `admin123`.
- Test PUT settings endpoint from frontend.

---

If you want, I can generate the exact Java classes and Flyway SQL files in a separate backend repository or patch a Spring Boot project if you provide that repo.
