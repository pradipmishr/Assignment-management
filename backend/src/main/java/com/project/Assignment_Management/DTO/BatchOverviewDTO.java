package com.project.Assignment_Management.DTO;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BatchOverviewDTO {
    private String index;
    private String batch;
    private int numberOfStudents;

    public BatchOverviewDTO(String year, String batch, int numberOfStudents) {
        this.index = year;
        this.batch = batch;
        this.numberOfStudents = numberOfStudents;
    }

}

