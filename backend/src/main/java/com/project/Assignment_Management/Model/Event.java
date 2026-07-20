package com.project.Assignment_Management.Model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data @NoArgsConstructor @AllArgsConstructor
public class Event {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable=false)
    private String title;

    @Column(length = 1000)
    private String description;

    // Public URL (or signed URL) to the image in Supabase Storage
    private String imageUrl;

    @ManyToOne(optional=false)
    @JoinColumn(name = "created_by")
    private Users createdBy;

    private LocalDateTime createdAt = LocalDateTime.now();
}
