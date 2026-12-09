package com.rohit.amulkart.order.controller;

import com.rohit.amulkart.order.service.OrderService;
import com.rohit.amulkart.user.entity.*;
import com.rohit.amulkart.user.repository.UserRepository;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminOrderController {
    private final OrderService orders;
    private final UserRepository users;

    public AdminOrderController(OrderService o, UserRepository u) {
        orders = o;
        users = u;
    }

    @GetMapping("/orders/today")
    public List<Map<String, Object>> today() {
        return orders.adminToday();
    }

    @GetMapping("/orders")
    public List<Map<String, Object>> all() {
        return orders.allOrders();
    }

    @GetMapping("/analytics/daily")
    public Map<String, Object> analytics() {
        return orders.analytics();
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        Map<String, Object> m = new LinkedHashMap<>(orders.analytics());
        m.put("totalCustomers", users.countByRole(Role.USER));
        m.put("pendingCustomers", users.countByAccountStatus(AccountStatus.PENDING));
        m.put("approvedCustomers", users.countByAccountStatus(AccountStatus.APPROVED));
        return m;
    }
}
