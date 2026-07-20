package com.project.Assignment_Management.DTO;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data @Builder
public class EventResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String imageUrl;      // public or signed URL
    private String createdByName; // optional: who posted
    private LocalDateTime createdAt;
}
