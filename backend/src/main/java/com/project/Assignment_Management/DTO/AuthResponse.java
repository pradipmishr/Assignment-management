package com.project.Assignment_Management.DTO;

import com.project.Assignment_Management.Model.Users;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AuthResponse {
    private String token;
    private Users.Role role;

    public AuthResponse(String token, Users.Role role) {
        this.token = token;
        this.role = role;
    }
}
