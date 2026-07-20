package com.project.Assignment_Management.DTO;

import lombok.Getter;
import java.util.List;

@Getter
public class TeacherDTO {

    private Long id;
    private String name;
    private String username;
    private String email;
    private String teacherRole;
    private int totalSubjects;

    // NEW
    private List<String> courseCodes;

    public TeacherDTO(
            Long id,
            String name,
            String username,
            String email,
            String teacherRole,
            int totalSubjects,
            List<String> courseCodes
    ) {
        this.id = id;
        this.name = name;
        this.username = username;
        this.email = email;
        this.teacherRole = teacherRole;
        this.totalSubjects = totalSubjects;
        this.courseCodes = courseCodes;
    }
}
