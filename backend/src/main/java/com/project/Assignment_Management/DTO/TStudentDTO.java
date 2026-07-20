package com.project.Assignment_Management.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class TStudentDTO {
    private Long id;
    private String name;
    private String rollNo;
    private String batch;
    private String semester;
    private String email;
    private String username;

    // Constructor
    public TStudentDTO(Long id, String name, String rollNo, String batch, String semester, String email, String username) {
        this.id = id;
        this.name = name;
        this.rollNo = rollNo;
        this.batch = batch;
        this.semester = semester;
        this.email = email;
        this.username = username;
    }


}

