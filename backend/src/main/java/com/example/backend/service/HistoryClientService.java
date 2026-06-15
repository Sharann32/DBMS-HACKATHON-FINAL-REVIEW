package com.example.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class HistoryClientService {

    @Value("${history.url:http://localhost:8082/api/history/settings}")
    private String historyUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @Async
    public void pushSettingHistory(Long userId, String settingKey, Object oldValue, Object newValue) {
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("userId", userId);
            body.put("settingKey", settingKey);
            body.put("oldValue", oldValue);
            body.put("newValue", newValue);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            restTemplate.postForEntity(historyUrl, request, String.class);
        } catch (Exception e) {
            System.err.println("Failed to push history event: " + e.getMessage());
        }
    }

    @Async
    public void pushAudit(Long adminId, String settingKey, Object oldValue, Object newValue) {
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("adminId", adminId);
            body.put("settingKey", settingKey);
            body.put("oldValue", oldValue);
            body.put("newValue", newValue);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            // Quick hack: change endpoint string locally
            restTemplate.postForEntity(historyUrl.replace("settings", "audit"), request, String.class);
        } catch (Exception e) {
            System.err.println("Failed to push audit event: " + e.getMessage());
        }
    }
}
