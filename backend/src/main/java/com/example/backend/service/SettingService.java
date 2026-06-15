package com.example.backend.service;

import com.example.backend.model.ConfigurationGroup;
import com.example.backend.model.Setting;
import com.example.backend.repository.ConfigurationGroupRepository;
import com.example.backend.repository.SettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class SettingService {

    private final SettingRepository settingRepository;
    private final ConfigurationGroupRepository groupRepository;

    public SettingService(SettingRepository settingRepository, ConfigurationGroupRepository groupRepository) {
        this.settingRepository = settingRepository;
        this.groupRepository = groupRepository;
    }

    public List<Setting> getAllSettings() {
        return settingRepository.findAll();
    }

    public Optional<Setting> getSettingById(Long id) {
        return settingRepository.findById(id);
    }

    public List<Setting> getSettingsByGroupId(Long groupId) {
        return settingRepository.findByConfigurationGroupId(groupId);
    }

    public Setting createSetting(Setting setting) {
        ConfigurationGroup group = groupRepository.findById(setting.getConfigurationGroup().getId())
                .orElseThrow(() -> new IllegalArgumentException("ConfigurationGroup not found"));
        setting.setConfigurationGroup(group);
        return settingRepository.save(setting);
    }

    @Transactional
    public Setting updateSetting(Long id, Setting updatedSetting) {
        Setting existing = settingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Setting not found"));
        existing.setKey(updatedSetting.getKey());
        existing.setValue(updatedSetting.getValue());
        existing.setDescription(updatedSetting.getDescription());
        if (updatedSetting.getConfigurationGroup() != null) {
            ConfigurationGroup group = groupRepository.findById(updatedSetting.getConfigurationGroup().getId())
                    .orElseThrow(() -> new IllegalArgumentException("ConfigurationGroup not found"));
            existing.setConfigurationGroup(group);
        }
        return settingRepository.save(existing);
    }

    public void deleteSetting(Long id) {
        settingRepository.deleteById(id);
    }
}
