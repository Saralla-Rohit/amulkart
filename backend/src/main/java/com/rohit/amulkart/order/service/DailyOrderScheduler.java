package com.rohit.amulkart.order.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class DailyOrderScheduler {
    private final OrderService orders;

    public DailyOrderScheduler(OrderService o) {
        orders = o;
    }

    @Scheduled(cron = "${app.ordering.scheduler-cron:0 0 3 * * *}", zone = "Asia/Kolkata")
    public void repeatOrders() {
        orders.generateForAll();
    }
}
