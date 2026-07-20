package com.project.Assignment_Management.Service;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import com.project.Assignment_Management.Model.UserPrincipal;
import com.project.Assignment_Management.Model.Users;

@Component
public class CurrentUserService {

    public Users getCurrentUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        if (principal instanceof UserPrincipal) {
            return ((UserPrincipal) principal).getUser();
        }
        // Optionally throw exception or return null if unauthenticated
        throw new RuntimeException("No authenticated user found");
    }

    public Long getCurrentUserId() {
        return getCurrentUser().getId();
    }

    public Users.Role getCurrentUserRole() {
        return getCurrentUser().getRole();
    }
}

