package com.rohit.amulkart.product.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "products")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(length = 600)
    private String description;
    @Column(name = "image_url", length = 1000)
    private String imageUrl;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;
    @Column(nullable = false, length = 30)
    private String unit;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private ProductType type;
    @Column(nullable = false)
    private int availableQuantity;
    @Column(nullable = false)
    private boolean featured;
    @Column(nullable = false)
    private boolean active = true;
    @Column(nullable = false)
    private boolean feedVisible = true;
    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String v) {
        name = v;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String v) {
        description = v;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String v) {
        imageUrl = v;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal v) {
        price = v;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String v) {
        unit = v;
    }

    public ProductType getType() {
        return type;
    }

    public void setType(ProductType v) {
        type = v;
    }

    public int getAvailableQuantity() {
        return availableQuantity;
    }

    public void setAvailableQuantity(int v) {
        availableQuantity = v;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean v) {
        featured = v;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean v) {
        active = v;
    }

    public boolean isFeedVisible() {
        return feedVisible;
    }

    public void setFeedVisible(boolean v) {
        feedVisible = v;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
