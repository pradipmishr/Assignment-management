package com.project.Assignment_Management.DTO;

import lombok.Data;

@Data
public class SubmissionResponseDTO {
    private Long id;
    private Long assignmentId;
    private String studentName;
    private String submissionDate;
    private String fileUrl;
}
