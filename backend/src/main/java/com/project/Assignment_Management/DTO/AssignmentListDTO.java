package com.project.Assignment_Management.DTO;

import lombok.Data;

@Data
public class AssignmentListDTO {
    private Long id;
    private String title;
    private String description;
    private String dueDate;
    private String teacherName;
    private String fileUrl;
}
