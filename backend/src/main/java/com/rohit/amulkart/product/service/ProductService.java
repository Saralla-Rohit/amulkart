package com.rohit.amulkart.product.service;

import com.rohit.amulkart.common.ApiException;
import com.rohit.amulkart.product.dto.ProductRequest;
import com.rohit.amulkart.product.entity.*;
import com.rohit.amulkart.product.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class ProductService {
    private final ProductRepository products;

    public ProductService(ProductRepository p) {
        products = p;
    }

    @Transactional
    public Product save(ProductRequest r, Long id) {
        Product p = id == null ? new Product()
                : products.findById(id).orElseThrow(() -> ApiException.notFound("Product not found"));
        p.setName(r.name());
        p.setDescription(r.description());
        p.setImageUrl(r.imageUrl());
        p.setPrice(r.price());
        p.setUnit(r.unit());
        p.setType(r.type());
        p.setAvailableQuantity(r.availableQuantity());
        p.setFeatured(r.featured());
        p.setActive(r.active());
        p.setFeedVisible(r.feedVisible());
        return products.save(p);
    }

    @Transactional
    public void deactivate(Long id) {
        Product p = products.findById(id).orElseThrow(() -> ApiException.notFound("Product not found"));
        p.setActive(false);
        p.setFeedVisible(false);
    }

    public Map<String, Object> view(Product p, boolean admin) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("name", p.getName());
        m.put("description", p.getDescription());
        m.put("imageUrl", p.getImageUrl());
        m.put("price", p.getPrice());
        m.put("unit", p.getUnit());
        m.put("type", p.getType());
        m.put("featured", p.isFeatured());
        m.put("active", p.isActive());
        m.put("feedVisible", p.isFeedVisible());
        m.put("outOfStock", p.getType() == ProductType.LIMITED && p.getAvailableQuantity() == 0);
        if (admin)
            m.put("availableQuantity", p.getAvailableQuantity());
        return m;
    }
}