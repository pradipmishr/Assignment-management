package com.project.Assignment_Management.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AdminDTO {
    private Long id;
    private String name;
    private String username;
    private String email;
}
