package com.rohit.amulkart.product.dto;

import com.rohit.amulkart.product.entity.ProductType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductRequest(@NotBlank @Size(max = 120) String name, @Size(max = 600) String description,
        String imageUrl, @NotNull @DecimalMin("0.01") BigDecimal price, @NotBlank String unit,
        @NotNull ProductType type, @Min(0) int availableQuantity, boolean featured, boolean active,
        boolean feedVisible) {
}