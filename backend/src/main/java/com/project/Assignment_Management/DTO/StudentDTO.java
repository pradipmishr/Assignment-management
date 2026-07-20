package com.project.Assignment_Management.DTO;

import lombok.*;

@Data
@AllArgsConstructor
@RequiredArgsConstructor
public class StudentDTO {
    private Long id;
    private String name;
    private String username;
    private String email;
    private String batch;
    private String rollNo;
    private String semester;


}
