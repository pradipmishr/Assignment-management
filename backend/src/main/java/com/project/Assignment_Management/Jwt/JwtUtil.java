package com.project.Assignment_Management.Jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import com.project.Assignment_Management.Model.UserPrincipal;

import java.util.Date;

@Component
public class JwtUtil {

    private final String SECRET_KEY = "f4a8c4e2a59f4d48bd65e29c7ea3cb9ef6a9b5dc98765432a1b2c3d4e5f6a7b8";
    // This should be stored securely and not hardcoded in production

    // Updated to accept UserPrincipal and add 'name' claim
    public String generateToken(UserPrincipal userPrincipal) {
        return Jwts.builder()
                .setSubject(userPrincipal.getUsername())
                .claim("roles", userPrincipal.getAuthorities())
                .claim("name", userPrincipal.getName())  // <-- Add user's full name here
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60)) // 1 hour
                .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
                .compact();
    }

    public String extractUsername(String token) {
        return Jwts.parser()
                .setSigningKey(SECRET_KEY)
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    // New method to extract 'name' claim from token
    public String extractName(String token) {
        return Jwts.parser()
                .setSigningKey(SECRET_KEY)
                .parseClaimsJws(token)
                .getBody()
                .get("name", String.class);
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return username.equals(userDetails.getUsername());
    }
}
