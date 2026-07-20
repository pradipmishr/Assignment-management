package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class TeacherSubmissionDTO {
    private Long submissionId;
    private String studentName;
    private String rollNo;
    private String submissionFile;
    private LocalDateTime submissionDate;
    private Integer grade;
    private String feedback;
}

