package com.rohit.amulkart.user.controller;

import com.rohit.amulkart.user.repository.UserRepository;
import com.rohit.amulkart.order.service.OrderService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.time.*;
import java.util.*;

@RestController
@RequestMapping("/api/user")
public class UserDashboardController {
    private final UserRepository users;
    private final OrderService orders;

    public UserDashboardController(UserRepository u, OrderService o) {
        users = u;
        orders = o;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(@AuthenticationPrincipal UserDetails d) {
        var u = users.findByUsername(d.getUsername()).orElseThrow();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("fullName", u.getFullName());
        m.put("date", LocalDate.now(ZoneId.of("Asia/Kolkata")));
        m.put("todayOrder", orders.today(d.getUsername()));
        return m;
    }
}
