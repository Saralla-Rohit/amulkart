package com.rohit.amulkart.order.repository;

import com.rohit.amulkart.order.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
}
