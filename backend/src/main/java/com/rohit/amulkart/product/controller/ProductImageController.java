package com.rohit.amulkart.product.controller;

import com.rohit.amulkart.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin/products/images")
public class ProductImageController {

    private final Path uploadFolder;

    public ProductImageController(@Value("${app.upload-dir:uploads/products}") String dir) {
        this.uploadFolder = Paths.get(dir).toAbsolutePath().normalize();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> upload(@RequestPart("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw ApiException.bad("Please choose an image file");
        }

        String type = file.getContentType();
        if (type == null) {
            throw ApiException.bad("Invalid file type");
        }

        String extension = "";
        if (type.equals("image/jpeg")) {
            extension = ".jpg";
        } else if (type.equals("image/png")) {
            extension = ".png";
        } else if (type.equals("image/webp")) {
            extension = ".webp";
        } else if (type.equals("image/avif")) {
            extension = ".avif";
        } else {
            throw ApiException.bad("Only JPG, PNG, WEBP, or AVIF images are supported");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw ApiException.bad("Image must be 5 MB or smaller");
        }

        Files.createDirectories(uploadFolder);

        String fileName = UUID.randomUUID() + extension;
        Path targetPath = uploadFolder.resolve(fileName).normalize();

        if (!targetPath.startsWith(uploadFolder)) {
            throw ApiException.bad("Invalid file name");
        }

        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        return Map.of("imageUrl", "/uploads/products/" + fileName);
    }
}