package com.rohit.amulkart.order.controller;

import com.rohit.amulkart.order.dto.*;
import com.rohit.amulkart.order.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/user/orders")
public class UserOrderController {
    private final OrderService orders;

    public UserOrderController(OrderService o) {
        orders = o;
    }

    @GetMapping("/today")
    public Map<String, Object> today(@AuthenticationPrincipal UserDetails u) {
        return orders.today(u.getUsername());
    }

    @PostMapping
    public Map<String, Object> create(@AuthenticationPrincipal UserDetails u) {
        return orders.initializeToday(u.getUsername());
    }

    @PutMapping("/today")
    public Map<String, Object> update(@AuthenticationPrincipal UserDetails u,
            @Valid @RequestBody OrderUpdateRequest r) {
        return orders.update(u.getUsername(), r);
    }

    @PostMapping("/today/items")
    public Map<String, Object> add(@AuthenticationPrincipal UserDetails u, @Valid @RequestBody AddOrderItemRequest r) {
        return orders.add(u.getUsername(), r);
    }

    @GetMapping("/history")
    public List<Map<String, Object>> history(@AuthenticationPrincipal UserDetails u) {
        return orders.history(u.getUsername());
    }
}
