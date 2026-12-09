package com.rohit.amulkart.order.service;

import com.rohit.amulkart.common.ApiException;
import com.rohit.amulkart.order.dto.*;
import com.rohit.amulkart.order.entity.*;
import com.rohit.amulkart.order.repository.*;
import com.rohit.amulkart.product.entity.*;
import com.rohit.amulkart.product.repository.*;
import com.rohit.amulkart.user.entity.*;
import com.rohit.amulkart.user.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.*;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.*;

@Service
public class OrderService {
    private final DailyOrderRepository orders;
    private final UserRepository users;
    private final ProductRepository products;
    private final ZoneId zone;
    private final LocalTime cutoff;

    public OrderService(DailyOrderRepository o, UserRepository u, ProductRepository p,
            @Value("${app.timezone:Asia/Kolkata}") String z, @Value("${app.ordering.regular-cutoff:16:00}") String c) {
        orders = o;
        users = u;
        products = p;
        zone = ZoneId.of(z);
        cutoff = LocalTime.parse(c);
    }

    private LocalDate today() {
        return LocalDate.now(zone);
    }

    private boolean regularOpen() {
        return LocalTime.now(zone).isBefore(cutoff);
    }

    private User user(String username) {
        return users.findByUsername(username).orElseThrow(() -> ApiException.notFound("User not found"));
    }

    @Transactional
    public DailyOrder ensureToday(User user) {
        LocalDate date = today();
        var existing = orders.findByUserIdAndOrderDate(user.getId(), date);
        if (existing.isPresent())
            return existing.get();
        DailyOrder order = new DailyOrder();
        order.setUser(user);
        order.setOrderDate(date);
        order.setOrderType(OrderType.AUTO_GENERATED);
        var previous = orders.findFirstByUserIdAndOrderDateBeforeOrderByOrderDateDesc(user.getId(), date);
        if (previous.isPresent()) {
            DailyOrder src = previous.get();
            for (OrderItem old : src.getItems()) {
                Product p = products.findLockedById(old.getProduct().getId()).orElse(null);
                if (p == null || !p.isActive())
                    continue;
                int qty = old.getQuantity();
                if (p.getType() == ProductType.LIMITED) {
                    if (p.getAvailableQuantity() < qty)
                        continue;
                    p.setAvailableQuantity(p.getAvailableQuantity() - qty);
                }
                OrderItem item = new OrderItem();
                item.setProduct(p);
                item.setProductName(old.getProductName());
                item.setUnit(old.getUnit());
                item.setUnitPrice(old.getUnitPrice());
                item.setQuantity(qty);
                order.addItem(item);
            }
        }
        recalculate(order);
        try {
            return orders.saveAndFlush(order);
        } catch (Exception e) {
            return orders.findByUserIdAndOrderDate(user.getId(), date)
                    .orElseThrow(() -> new IllegalStateException(
                            "Could not create today's order", e));
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Object> today(String username) {
        User u = user(username);
        DailyOrder o = orders.findByUserIdAndOrderDate(u.getId(), today()).orElse(null);
        if (o == null) {
            return Map.of("exists", false, "date", today().toString(), "items", List.of(), "total", BigDecimal.ZERO,
                    "regularEditingOpen", regularOpen());
        }
        return view(o, false);
    }

    @Transactional
    public Map<String, Object> initializeToday(String username) {
        return view(ensureToday(user(username)), false);
    }

    @Transactional
    public Map<String, Object> add(String username, AddOrderItemRequest req) {
        User u = user(username);
        DailyOrder o = ensureToday(u);
        Product p = products.findLockedById(req.productId())
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        if (!p.isActive() || !p.isFeedVisible())
            throw ApiException.bad("Product is not available");
        if (p.getType() == ProductType.REGULAR && !regularOpen())
            throw ApiException.bad("Regular product ordering is closed for today");
        if (p.getType() == ProductType.LIMITED && p.getAvailableQuantity() < req.quantity())
            throw ApiException.bad("Insufficient limited-product stock");
        OrderItem existing = o.getItems().stream().filter(i -> i.getProduct().getId().equals(p.getId())).findFirst()
                .orElse(null);
        if (existing == null) {
            if (p.getType() == ProductType.LIMITED)
                p.setAvailableQuantity(p.getAvailableQuantity() - req.quantity());
            OrderItem i = new OrderItem();
            i.setProduct(p);
            i.setProductName(p.getName());
            i.setUnit(p.getUnit());
            i.setUnitPrice(p.getPrice());
            i.setQuantity(req.quantity());
            o.addItem(i);
            o.setOrderType(OrderType.MANUAL);
            recalculate(o);
        }
        return view(o, false);
    }

    @Transactional
    public Map<String, Object> update(String username, OrderUpdateRequest req) {
        User u = user(username);
        DailyOrder o = ensureToday(u);
        Map<Long, Integer> desired = req.items().stream().collect(
                Collectors.toMap(OrderUpdateRequest.Line::productId, OrderUpdateRequest.Line::quantity, (a, b) -> b));
        for (OrderItem item : new ArrayList<>(o.getItems())) {
            Long id = item.getProduct().getId();
            int wanted = desired.getOrDefault(id, 0);
            Product p = products.findLockedById(id).orElseThrow(() -> ApiException.notFound("Product not found"));
            if (p.getType() == ProductType.REGULAR && !regularOpen() && wanted != item.getQuantity())
                throw ApiException.bad("Regular products are locked after 4 PM IST");
            int delta = wanted - item.getQuantity();
            if (p.getType() == ProductType.LIMITED && delta > p.getAvailableQuantity())
                throw ApiException.bad("Insufficient stock for " + p.getName());
            if (p.getType() == ProductType.LIMITED)
                p.setAvailableQuantity(p.getAvailableQuantity() - delta);
            if (wanted == 0)
                o.removeItem(item);
            else
                item.setQuantity(wanted);
        }
        for (var e : desired.entrySet()) {
            if (o.getItems().stream().anyMatch(i -> i.getProduct().getId().equals(e.getKey())))
                continue;
            if (e.getValue() == 0)
                continue;
            Product p = products.findLockedById(e.getKey())
                    .orElseThrow(() -> ApiException.notFound("Product not found"));
            if (!p.isActive())
                throw ApiException.bad("Product is inactive");
            if (p.getType() == ProductType.REGULAR && !regularOpen())
                throw ApiException.bad("Regular products are locked after 4 PM IST");
            if (p.getType() == ProductType.LIMITED && p.getAvailableQuantity() < e.getValue())
                throw ApiException.bad("Insufficient stock for " + p.getName());
            if (p.getType() == ProductType.LIMITED)
                p.setAvailableQuantity(p.getAvailableQuantity() - e.getValue());
            OrderItem i = new OrderItem();
            i.setProduct(p);
            i.setProductName(p.getName());
            i.setUnit(p.getUnit());
            i.setUnitPrice(p.getPrice());
            i.setQuantity(e.getValue());
            o.addItem(i);
        }
        o.setOrderType(OrderType.MANUAL);
        recalculate(o);
        return view(o, false);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> history(String username) {
        User u = user(username);
        return orders.findByUserIdOrderByOrderDateDesc(u.getId()).stream()
                .filter(o -> o.getOrderDate().isBefore(today())).map(o -> view(o, false)).toList();
    }

    @Transactional
    public void generateForAll() {
        for (User u : users.findAll()) {
            if (u.getRole() == Role.USER && u.isActive() && u.getAccountStatus() == AccountStatus.APPROVED
                    && orders.findFirstByUserIdAndOrderDateBeforeOrderByOrderDateDesc(u.getId(), today()).isPresent())
                ensureToday(u);
        }
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> adminToday() {
        return orders.findByOrderDateOrderByCreatedAtDesc(today()).stream().map(o -> view(o, true)).toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> allOrders() {
        return orders.findAll().stream().sorted(Comparator.comparing(DailyOrder::getOrderDate).reversed())
                .map(o -> view(o, true)).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> analytics() {
        List<DailyOrder> day = orders.findByOrderDateOrderByCreatedAtDesc(today());
        Map<String, BigDecimal> demand = new TreeMap<>();
        Map<String, BigDecimal> revenue = new TreeMap<>();
        for (DailyOrder o : day)
            for (OrderItem i : o.getItems()) {
                String k = i.getProductName() + " (" + i.getUnit() + ")";
                demand.merge(k, BigDecimal.valueOf(i.getQuantity()), BigDecimal::add);
                revenue.merge(k, i.getSubtotal(), BigDecimal::add);
            }
        BigDecimal total = day.stream().map(DailyOrder::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of(
                "date", today().toString(),
                "totalOrders", day.size(),
                "estimatedRevenue", total,
                "productDemand", demand,
                "productRevenue", revenue);
    }

    private void recalculate(DailyOrder o) {
        o.setTotal(o.getItems().stream().map(OrderItem::getSubtotal).reduce(BigDecimal.ZERO, BigDecimal::add));
    }

    private Map<String, Object> view(DailyOrder o, boolean admin) {
        List<Map<String, Object>> lines = o.getItems().stream().map(i -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("productId", i.getProduct().getId());
            m.put("productName", i.getProductName());
            m.put("unit", i.getUnit());
            m.put("unitPrice", i.getUnitPrice());
            m.put("quantity", i.getQuantity());
            m.put("subtotal", i.getSubtotal());
            m.put("type", i.getProduct().getType());
            return m;
        }).toList();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("date", o.getOrderDate());
        m.put("orderType", o.getOrderType());
        m.put("total", o.getTotal());
        m.put("createdAt", o.getCreatedAt());
        m.put("updatedAt", o.getUpdatedAt());
        m.put("items", lines);
        m.put("regularEditingOpen", regularOpen());
        if (admin) {
            m.put("userId", o.getUser().getId());
            m.put("customerName", o.getUser().getFullName());
            m.put("username", o.getUser().getUsername());
        }
        return m;
    }
}
