package com.example.backend.repository;

import com.example.backend.model.ConfigurationGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ConfigurationGroupRepository extends JpaRepository<ConfigurationGroup, Long> {
    Optional<ConfigurationGroup> findByName(String name);
}
