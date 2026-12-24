package com.mmh.Spring_Security.Mapper;

import com.mmh.Spring_Security.Entity.User;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
public class UserMapper {

    public Map<String, Object> toPayload(User user, String token) {
        Map<String, Object> map = new HashMap<>();
        if (token != null) {
            map.put("token", token);
        }
        map.put("username", user.getUsername());
        map.put("email", user.getEmail());
        map.put("fullName", user.getFullName());
        map.put("department", user.getDepartment() != null ? user.getDepartment() : "General");
        map.put("jobTitle", user.getJobTitle() != null ? user.getJobTitle() : "Staff");
        map.put("role", user.getRole().name());
        map.put("lastUsernameChangedAt", user.getLastUsernameChangedAt());
        map.put("lastPasswordChangedAt", user.getLastPasswordChangedAt());
        return map;
    }
}