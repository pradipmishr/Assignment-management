package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TeacherDashboardDTO {
    private String name;
    private String email;
    private String teacherRole;
    private int totalSubjects;
    private List<String> assignedClasses;
    private List<SubjectInfo> assignedSubjects;
    private List<String> courseCodes;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class SubjectInfo {
        private String code;
        private String name;
        private String semester;
    }
}

