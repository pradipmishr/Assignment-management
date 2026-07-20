package com.project.Assignment_Management.Model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data

public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String code; // Unique code for the course, e.g., "CS101"
    @Column(name = "name",unique = true)
    private String courseName;
    private String description;
    private Integer semester;

}