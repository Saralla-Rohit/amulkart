package com.rohit.amulkart.order.repository;

import com.rohit.amulkart.order.entity.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.*;

public interface DailyOrderRepository extends JpaRepository<DailyOrder, Long> {
    Optional<DailyOrder> findByUserIdAndOrderDate(Long userId, LocalDate date);

    List<DailyOrder> findByUserIdOrderByOrderDateDesc(Long userId);

    List<DailyOrder> findByOrderDateOrderByCreatedAtDesc(LocalDate date);

    Optional<DailyOrder> findFirstByUserIdAndOrderDateBeforeOrderByOrderDateDesc(Long userId, LocalDate date);

    long countByOrderDate(LocalDate date);

    List<DailyOrder> findAllByOrderByOrderDateDescCreatedAtDesc();
}
