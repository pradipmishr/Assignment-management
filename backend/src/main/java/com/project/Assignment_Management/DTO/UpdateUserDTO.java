package com.project.Assignment_Management.DTO;

import lombok.Data;

import java.util.List;

@Data
public class UpdateUserDTO {
    private Long id;
    private String name;
    private String username;
    private String email;
    private String password;
    private String rollNo;
    private String batch;
    private String semester;
    private String teacherRole;

    // NEW: for teacher course assignments by course code (e.g., "CS101")
    private List<String> courseCodes;
}


