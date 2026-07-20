package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class AdminSemesterSubmissionsDTO {
    private Integer semester;
    private List<CourseGroupDTO> courses;
}
