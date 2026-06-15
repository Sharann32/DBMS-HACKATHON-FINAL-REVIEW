package com.example.backend.service;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class RateLimitingService {
    private final Map<String, List<Long>> ipRequestTimes = new ConcurrentHashMap<>();
    private static final int MAX_REQUESTS_PER_MINUTE = 10;

    public boolean isRateLimited(String ipAddress) {
        long now = System.currentTimeMillis();
        long oneMinuteAgo = now - 60000;

        List<Long> times = ipRequestTimes.computeIfAbsent(ipAddress, k -> new CopyOnWriteArrayList<>());
        
        // Remove requests older than 1 minute
        times.removeIf(t -> t < oneMinuteAgo);

        if (times.size() >= MAX_REQUESTS_PER_MINUTE) {
            return true;
        }

        times.add(now);
        return false;
    }
}
