package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class StudentOverviewDTO {

    private String name;
    private String username;
    private String rollNo;
    private String email;
    private String batch;
    private String semester;

    // derived stats (from existing relations)
    private int enrolledCoursesCount;
    private int submissionsCount;
}
