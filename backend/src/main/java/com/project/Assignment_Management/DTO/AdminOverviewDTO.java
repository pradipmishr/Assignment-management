package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
@Getter
@Setter
@AllArgsConstructor

public class AdminOverviewDTO {
    private String username;
    private int totalStudents;
    private int totalTeachers;
    private int totalAdmin;
    private List<BatchOverviewDTO> batchOverview;




}
