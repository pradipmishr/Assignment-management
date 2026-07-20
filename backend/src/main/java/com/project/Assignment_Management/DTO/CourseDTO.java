package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CourseDTO{
        Long id;
        String code;
        String name;
        String description;
        Integer semester;
}
