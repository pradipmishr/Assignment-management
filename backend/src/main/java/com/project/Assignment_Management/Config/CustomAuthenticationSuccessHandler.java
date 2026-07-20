package com.project.Assignment_Management.Config;

import com.project.Assignment_Management.Model.UserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class CustomAuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        HttpSession session = request.getSession();

        UserPrincipal userDetails = (UserPrincipal) authentication.getPrincipal();
        String fullName = userDetails.getName();

        session.setAttribute("username", fullName);

        response.setStatus(HttpServletResponse.SC_OK);
        response.getWriter().write("Login successful");
    }
}


