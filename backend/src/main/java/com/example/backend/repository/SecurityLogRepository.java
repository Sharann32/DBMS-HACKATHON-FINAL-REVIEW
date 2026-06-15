package com.example.backend.repository;

import com.example.backend.model.SecurityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface SecurityLogRepository extends JpaRepository<SecurityLog, Long> {
    long countByEventType(String eventType);

    @Query("SELECT s FROM SecurityLog s JOIN FETCH s.user ORDER BY s.createdAt DESC")
    List<SecurityLog> findTop20ByOrderByCreatedAtDesc();

    List<SecurityLog> findByUserIdOrderByCreatedAtDesc(Long userId);
}
