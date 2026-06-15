package com.example.backend.repository;

import com.example.backend.model.Setting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SettingRepository extends JpaRepository<Setting, Long> {
    List<Setting> findByConfigurationGroupId(Long configurationGroupId);
}
