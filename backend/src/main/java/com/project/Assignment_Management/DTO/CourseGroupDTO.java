package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.List;

@Data
@AllArgsConstructor
public class CourseGroupDTO {
    private String courseCode;
    private String courseName;
    private List<AssignmentGroupDTO> assignments;
}
