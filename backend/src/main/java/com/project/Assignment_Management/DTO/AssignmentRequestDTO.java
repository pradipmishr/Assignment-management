package com.project.Assignment_Management.DTO;


import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;

@AllArgsConstructor
@Data
public class AssignmentRequestDTO {
    private String title;
    private String description;
    private Long courseId;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate dueDate;
}

