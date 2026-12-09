package com.rohit.amulkart.user.controller;

import com.rohit.amulkart.user.entity.*;
import com.rohit.amulkart.user.repository.UserRepository;
import com.rohit.amulkart.user.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {
    private final UserRepository users;
    private final UserService service;

    public AdminUserController(UserRepository u, UserService s) {
        users = u;
        service = s;
    }

    record CreateUser(@NotBlank String username, @NotBlank @Size(min = 8, max = 72) String password,
            @NotBlank String fullName, @NotBlank @Pattern(regexp = "^[0-9]{10,15}$") String mobileNumber) {
    }

    @GetMapping
    public List<Map<String, Object>> all() {
        return users.findAll().stream().filter(u -> u.getRole() == Role.USER).map(service::view).toList();
    }

    @GetMapping("/pending")
    public List<Map<String, Object>> pending() {
        return users.findByAccountStatus(AccountStatus.PENDING).stream().map(service::view).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@Valid @RequestBody CreateUser r) {
        return service.view(service.createByAdmin(r.username(), r.password(), r.fullName(), r.mobileNumber()));
    }

    @PutMapping("/{id}/approve")
    public Map<String, Object> approve(@PathVariable Long id) {
        return service.view(service.setApproval(id, AccountStatus.APPROVED));
    }

    @PutMapping("/{id}/reject")
    public Map<String, Object> reject(@PathVariable Long id) {
        return service.view(service.setApproval(id, AccountStatus.REJECTED));
    }

    @PutMapping("/{id}/active")
    public Map<String, Object> active(@PathVariable Long id, @RequestBody Map<String, Boolean> b) {
        return service.view(service.setActive(id, Boolean.TRUE.equals(b.get("active"))));
    }
}