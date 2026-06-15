package com.example.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class SettingDto {
    private Long id;

    @NotBlank(message = "Setting key is required")
    @Size(max = 255, message = "Setting key must be less than 255 characters")
    private String key;

    @NotBlank(message = "Setting value is required")
    private String value;

    @Size(max = 1024, message = "Description must be less than 1024 characters")
    private String description;

    @NotNull(message = "Configuration group ID is required")
    private Long configurationGroupId;

    public SettingDto() {}

    public SettingDto(Long id, String key, String value, String description, Long configurationGroupId) {
        this.id = id;
        this.key = key;
        this.value = value;
        this.description = description;
        this.configurationGroupId = configurationGroupId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }
    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Long getConfigurationGroupId() { return configurationGroupId; }
    public void setConfigurationGroupId(Long configurationGroupId) { this.configurationGroupId = configurationGroupId; }
}
