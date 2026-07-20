package com.project.Assignment_Management.DTO;

import lombok.Data;

@Data
public class EventRequestDTO {
    private String title;
    private String description; // image comes as MultipartFile in the controller
}
