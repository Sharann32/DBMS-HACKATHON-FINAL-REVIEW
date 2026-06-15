package com.example.backend.controller;

import com.example.backend.dto.SettingDto;
import com.example.backend.model.ConfigurationGroup;
import com.example.backend.model.Setting;
import com.example.backend.service.SettingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/settings")
public class SettingController {

    private final SettingService service;

    public SettingController(SettingService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<SettingDto>> getAllSettings() {
        List<SettingDto> settings = service.getAllSettings().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(settings);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SettingDto> getSettingById(@PathVariable Long id) {
        return service.getSettingById(id)
                .map(this::toDto)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/group/{groupId}")
    public ResponseEntity<List<SettingDto>> getSettingsByGroup(@PathVariable Long groupId) {
        List<SettingDto> settings = service.getSettingsByGroupId(groupId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(settings);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SettingDto> createSetting(@Valid @RequestBody SettingDto dto) {
        Setting setting = toEntity(dto);
        Setting created = service.createSetting(setting);
        return ResponseEntity.ok(toDto(created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SettingDto> updateSetting(@PathVariable Long id, @Valid @RequestBody SettingDto dto) {
        Setting setting = toEntity(dto);
        Setting updated = service.updateSetting(id, setting);
        return ResponseEntity.ok(toDto(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSetting(@PathVariable Long id) {
        service.deleteSetting(id);
        return ResponseEntity.noContent().build();
    }

    private SettingDto toDto(Setting setting) {
        return new SettingDto(
                setting.getId(),
                setting.getKey(),
                setting.getValue(),
                setting.getDescription(),
                setting.getConfigurationGroup().getId()
        );
    }

    private Setting toEntity(SettingDto dto) {
        Setting setting = new Setting();
        setting.setKey(dto.getKey());
        setting.setValue(dto.getValue());
        setting.setDescription(dto.getDescription());
        if (dto.getConfigurationGroupId() != null) {
            ConfigurationGroup group = new ConfigurationGroup();
            group.setId(dto.getConfigurationGroupId());
            setting.setConfigurationGroup(group);
        }
        return setting;
    }
}
