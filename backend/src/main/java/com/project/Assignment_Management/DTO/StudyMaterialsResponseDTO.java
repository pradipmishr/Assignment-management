package com.project.Assignment_Management.DTO;

import lombok.Data;

@Data
public class StudyMaterialsResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String teacherName;
    private String fileUrl;
    private String createdAt;
}
