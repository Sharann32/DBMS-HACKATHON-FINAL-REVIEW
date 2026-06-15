package com.example.backend.service;

import com.example.backend.model.ConfigurationGroup;
import com.example.backend.repository.ConfigurationGroupRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ConfigurationGroupService {

    private final ConfigurationGroupRepository repository;

    public ConfigurationGroupService(ConfigurationGroupRepository repository) {
        this.repository = repository;
    }

    public List<ConfigurationGroup> getAllGroups() {
        return repository.findAll();
    }

    public Optional<ConfigurationGroup> getGroupById(Long id) {
        return repository.findById(id);
    }

    public ConfigurationGroup createGroup(ConfigurationGroup group) {
        return repository.save(group);
    }

    @Transactional
    public ConfigurationGroup updateGroup(Long id, ConfigurationGroup updatedGroup) {
        ConfigurationGroup group = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("ConfigurationGroup not found"));
        group.setName(updatedGroup.getName());
        group.setDescription(updatedGroup.getDescription());
        return repository.save(group);
    }

    public void deleteGroup(Long id) {
        repository.deleteById(id);
    }
}
