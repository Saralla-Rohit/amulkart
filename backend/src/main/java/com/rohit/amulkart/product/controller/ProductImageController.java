package com.rohit.amulkart.product.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin/products/images")
public class ProductImageController {
    private final Path root;

    public ProductImageController(@Value("${app.upload-dir:uploads/products}") String dir) {
        root = Paths.get(dir).toAbsolutePath().normalize();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> upload(@RequestPart("file") MultipartFile file) throws Exception {
        if (file.isEmpty())
            throw new IllegalArgumentException("Choose an image file");
        String type = Objects.toString(file.getContentType(), "");
        if (!List.of("image/jpeg", "image/png", "image/webp", "image/avif").contains(type))
            throw new IllegalArgumentException("Only JPG, PNG, WEBP, or AVIF images are supported");
        if (file.getSize() > 5 * 1024 * 1024)
            throw new IllegalArgumentException("Image must be 5 MB or smaller");
        Files.createDirectories(root);
        String ext = switch (type) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".avif";
        };
        String name = UUID.randomUUID() + ext;
        Path target = root.resolve(name).normalize();
        if (!target.startsWith(root))
            throw new IllegalArgumentException("Invalid file name");
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        return Map.of("imageUrl", "/uploads/products/" + name);
    }
}
