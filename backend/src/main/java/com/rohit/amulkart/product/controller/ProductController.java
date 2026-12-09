package com.rohit.amulkart.product.controller;

import com.rohit.amulkart.product.dto.ProductRequest;
import com.rohit.amulkart.product.entity.*;
import com.rohit.amulkart.product.repository.ProductRepository;
import com.rohit.amulkart.product.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
public class ProductController {
    private final ProductRepository products;
    private final ProductService service;

    public ProductController(ProductRepository p, ProductService s) {
        products = p;
        service = s;
    }

    @GetMapping("/api/user/products")
    public List<Map<String, Object>> userProducts() {
        return products.findByActiveTrueAndFeedVisibleTrueOrderByTypeAscNameAsc().stream()
                .map(p -> service.view(p, false)).toList();
    }

    @GetMapping("/api/user/products/featured")
    public List<Map<String, Object>> featured() {
        return products.findByActiveTrueAndFeaturedTrueOrderByNameAsc().stream().filter(Product::isFeedVisible)
                .map(p -> service.view(p, false)).toList();
    }

    @GetMapping("/api/user/products/limited")
    public List<Map<String, Object>> limited() {
        return products.findByActiveTrueAndTypeOrderByNameAsc(ProductType.LIMITED).stream()
                .filter(Product::isFeedVisible).map(p -> service.view(p, false)).toList();
    }

    @GetMapping("/api/admin/products")
    public List<Map<String, Object>> adminProducts() {
        return products.findAll().stream().map(p -> service.view(p, true)).toList();
    }

    @PostMapping("/api/admin/products")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@Valid @RequestBody ProductRequest r) {
        return service.view(service.save(r, null), true);
    }

    @PutMapping("/api/admin/products/{id}")
    public Map<String, Object> update(@PathVariable Long id, @Valid @RequestBody ProductRequest r) {
        return service.view(service.save(r, id), true);
    }

    @DeleteMapping("/api/admin/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.deactivate(id);
    }
}