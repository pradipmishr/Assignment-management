package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.List;

@Data
@AllArgsConstructor
public class AssignmentGroupDTO {
    private Long assignmentId;
    private String title;
    private String dueDate;     // from Assignment.dueDate
    private String teacherName; // from Assignment.teacher.name (if present)

    private int totalSubmissions;
    private int gradedCount;
    private int pendingCount;

    private List<SubmissionItemDTO> submissions;
}
