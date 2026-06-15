package com.example.backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_settings")
public class UserSettings {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String theme = "Light";
    private String language = "English";
    private String accent = "#2563eb";
    private String dateFormat = "MM/DD/YYYY";
    private String timeFormat = "12h";
    private String fontSize = "medium";
    private String density = "comfortable";

    private Boolean privateAccount = false;
    private Boolean showEmail = false;
    private Boolean activity = false;
    private Boolean dataSharing = false;
    private Boolean securityAlerts = true;
    private Boolean deviceSessions = true;
    private Boolean autoSave = true;
    private Boolean performanceMode = false;

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public UserSettings() {}

    // getters/setters omitted for brevity - include them for compile completeness
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public String getAccent() { return accent; }
    public void setAccent(String accent) { this.accent = accent; }
    public String getDateFormat() { return dateFormat; }
    public void setDateFormat(String dateFormat) { this.dateFormat = dateFormat; }
    public String getTimeFormat() { return timeFormat; }
    public void setTimeFormat(String timeFormat) { this.timeFormat = timeFormat; }
    public String getFontSize() { return fontSize; }
    public void setFontSize(String fontSize) { this.fontSize = fontSize; }
    public String getDensity() { return density; }
    public void setDensity(String density) { this.density = density; }

    public Boolean getPrivateAccount() { return privateAccount; }
    public void setPrivateAccount(Boolean privateAccount) { this.privateAccount = privateAccount; }

    public Boolean getShowEmail() { return showEmail; }
    public void setShowEmail(Boolean showEmail) { this.showEmail = showEmail; }

    public Boolean getActivity() { return activity; }
    public void setActivity(Boolean activity) { this.activity = activity; }

    public Boolean getDataSharing() { return dataSharing; }
    public void setDataSharing(Boolean dataSharing) { this.dataSharing = dataSharing; }

    public Boolean getSecurityAlerts() { return securityAlerts; }
    public void setSecurityAlerts(Boolean securityAlerts) { this.securityAlerts = securityAlerts; }

    public Boolean getDeviceSessions() { return deviceSessions; }
    public void setDeviceSessions(Boolean deviceSessions) { this.deviceSessions = deviceSessions; }

    public Boolean getAutoSave() { return autoSave; }
    public void setAutoSave(Boolean autoSave) { this.autoSave = autoSave; }

    public Boolean getPerformanceMode() { return performanceMode; }
    public void setPerformanceMode(Boolean performanceMode) { this.performanceMode = performanceMode; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
