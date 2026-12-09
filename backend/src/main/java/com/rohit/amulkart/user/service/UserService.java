package com.rohit.amulkart.user.service;

import com.rohit.amulkart.auth.dto.RegisterRequest;
import com.rohit.amulkart.common.ApiException;
import com.rohit.amulkart.user.entity.*;
import com.rohit.amulkart.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class UserService {
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public UserService(UserRepository u, PasswordEncoder e) {
        users = u;
        encoder = e;
    }

    @Transactional
    public User register(RegisterRequest r) {
        if (users.existsByUsername(r.username()))
            throw ApiException.conflict("Username already exists");
        if (users.existsByMobileNumber(r.mobileNumber()))
            throw ApiException.conflict("Mobile number already registered");
        User u = new User();
        u.setUsername(r.username());
        u.setPassword(encoder.encode(r.password()));
        u.setFullName(r.fullName());
        u.setMobileNumber(r.mobileNumber());
        u.setRole(Role.USER);
        u.setAccountStatus(AccountStatus.PENDING);
        return users.save(u);
    }

    @Transactional
    public User createByAdmin(String username, String password, String name, String mobile) {
        if (users.existsByUsername(username) || users.existsByMobileNumber(mobile))
            throw ApiException.conflict("Username or mobile number already exists");
        User u = new User();
        u.setUsername(username);
        u.setPassword(encoder.encode(password));
        u.setFullName(name);
        u.setMobileNumber(mobile);
        u.setRole(Role.USER);
        u.setAccountStatus(AccountStatus.APPROVED);
        return users.save(u);
    }

    @Transactional
    public User setApproval(Long id, AccountStatus status) {
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("User not found"));
        if (u.getRole() == Role.ADMIN)
            throw ApiException.bad("Admin account cannot be changed here");
        u.setAccountStatus(status);
        return u;
    }

    @Transactional
    public User setActive(Long id, boolean active) {
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("User not found"));
        if (u.getRole() == Role.ADMIN)
            throw ApiException.bad("Admin account cannot be deactivated here");
        u.setActive(active);
        return u;
    }

    public Map<String, Object> view(User u) {
        return Map.of("id", u.getId(), "username", u.getUsername(), "fullName", u.getFullName(), "mobileNumber",
                u.getMobileNumber(), "role", u.getRole(), "accountStatus", u.getAccountStatus(), "active", u.isActive(),
                "createdAt", u.getCreatedAt());
    }
}