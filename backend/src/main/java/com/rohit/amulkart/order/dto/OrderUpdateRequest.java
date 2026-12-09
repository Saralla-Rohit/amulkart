package com.rohit.amulkart.order.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record OrderUpdateRequest(@NotNull @Valid List<Line> items) {
    public record Line(@NotNull Long productId, @Min(0) @Max(10000) int quantity) {
    }
}