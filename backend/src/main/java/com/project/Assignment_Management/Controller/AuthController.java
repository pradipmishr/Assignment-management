package com.project.Assignment_Management.Controller;

import com.project.Assignment_Management.DTO.AuthRequest;
import com.project.Assignment_Management.DTO.AuthResponse;
import com.project.Assignment_Management.Jwt.JwtUtil;
import com.project.Assignment_Management.Model.UserPrincipal;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;
@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsersRepository userRepository;
    private final JwtUtil jwtUtil;
    @Autowired
    private PasswordEncoder passwordEncoder;


    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        Users user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: "
                        + request.getUsername()));

        UserPrincipal userPrincipal = new UserPrincipal(user);

        String token = jwtUtil.generateToken(userPrincipal);

        return ResponseEntity.ok(new AuthResponse(token, user.getRole()));
    }

    @PostMapping("/adminlogin")
    public ResponseEntity<?> adminLogin(@RequestBody AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        Users user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + request.getUsername()));

        if (user.getRole() != Users.Role.ADMIN) {
            return ResponseEntity.badRequest().body("Access denied: Only admins can log in here.");
        }

        UserPrincipal userPrincipal = new UserPrincipal(user);

        String token = jwtUtil.generateToken(userPrincipal);

        return ResponseEntity.ok(new AuthResponse(token, user.getRole()));
    }




}