package com.example.backend.controller;

import com.example.backend.dto.ConfigurationGroupDto;
import com.example.backend.model.ConfigurationGroup;
import com.example.backend.service.ConfigurationGroupService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/configuration-groups")
public class ConfigurationGroupController {

    private final ConfigurationGroupService service;

    public ConfigurationGroupController(ConfigurationGroupService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<ConfigurationGroupDto>> getAllGroups() {
        List<ConfigurationGroupDto> groups = service.getAllGroups().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(groups);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConfigurationGroupDto> getGroupById(@PathVariable Long id) {
        return service.getGroupById(id)
                .map(this::toDto)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ConfigurationGroupDto> createGroup(@Valid @RequestBody ConfigurationGroupDto dto) {
        ConfigurationGroup group = toEntity(dto);
        ConfigurationGroup created = service.createGroup(group);
        return ResponseEntity.ok(toDto(created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ConfigurationGroupDto> updateGroup(@PathVariable Long id, @Valid @RequestBody ConfigurationGroupDto dto) {
        ConfigurationGroup group = toEntity(dto);
        ConfigurationGroup updated = service.updateGroup(id, group);
        return ResponseEntity.ok(toDto(updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteGroup(@PathVariable Long id) {
        service.deleteGroup(id);
        return ResponseEntity.noContent().build();
    }

    private ConfigurationGroupDto toDto(ConfigurationGroup group) {
        return new ConfigurationGroupDto(group.getId(), group.getName(), group.getDescription());
    }

    private ConfigurationGroup toEntity(ConfigurationGroupDto dto) {
        ConfigurationGroup group = new ConfigurationGroup();
        group.setName(dto.getName());
        group.setDescription(dto.getDescription());
        return group;
    }
}
