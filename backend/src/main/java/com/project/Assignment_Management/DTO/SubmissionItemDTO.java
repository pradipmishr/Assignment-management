package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class SubmissionItemDTO {
    private Long submissionId;
    private String studentName;
    private String rollNo;
    private String submissionDate;
    private String fileUrl;
    private Integer grade;
    private String feedback;
}
