package com.rohit.amulkart.order.dto;

import jakarta.validation.constraints.*;

public record AddOrderItemRequest(@NotNull Long productId, @Min(1) @Max(10000) int quantity) {
}