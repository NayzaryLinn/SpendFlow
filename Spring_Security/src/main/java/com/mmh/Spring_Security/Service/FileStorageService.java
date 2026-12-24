package com.mmh.Spring_Security.Service;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadDir = Paths.get("uploads/receipts").toAbsolutePath().normalize();

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp",
            "application/pdf"
    );

    public FileStorageService() {
        try {
            Files.createDirectories(this.uploadDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize upload directory", e);
        }
    }

    public String storeReceipt(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new RuntimeException("Invalid file type! Only JPG, PNG, WEBP, or PDF receipts are allowed.");
        }

        if (file.getSize() > 5 * 1024 * 1024) { // 5MB Limit
            throw new RuntimeException("Receipt file size must be less than 5MB.");
        }

        String ext = switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "application/pdf" -> ".pdf";
            default -> "";
        };

        String safeFileName = UUID.randomUUID() + ext;

        try {
            Path targetLocation = this.uploadDir.resolve(safeFileName).normalize();
            if (!targetLocation.startsWith(this.uploadDir)) {
                throw new SecurityException("Invalid file path!");
            }
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            return safeFileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store receipt file.", e);
        }
    }

    public Resource loadReceipt(String fileName) {
        try {
            Path filePath = this.uploadDir.resolve(fileName).normalize();
            if (!filePath.startsWith(this.uploadDir)) {
                throw new SecurityException("Unauthorized file path access!");
            }
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new RuntimeException("Receipt file not found.");
        } catch (MalformedURLException e) {
            throw new RuntimeException("Receipt file not found.", e);
        }
    }

    public void deleteReceipt(String fileName) {
        if (fileName == null || fileName.isBlank()) return;
        try {
            Path filePath = this.uploadDir.resolve(fileName).normalize();
            if (filePath.startsWith(this.uploadDir)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException ignored) {
        }
    }
}