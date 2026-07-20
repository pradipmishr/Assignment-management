package com.project.Assignment_Management.Model;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

public class UserPrincipal implements UserDetails {

    private final String username;
    private final String password;
    private final String name;
    private final Users.Role role;

    // Add this field to hold full Users entity
    private final Users user;

    // Constructor from Users entity
    public UserPrincipal(Users user) {
        if (user == null) {
            throw new IllegalArgumentException("User cannot be null");
        }
        this.user = user; // store the whole Users entity
        this.username = user.getUsername();
        this.password = user.getPassword();
        this.role = user.getRole();
        this.name = user.getName();
    }

    // New constructor for building from token claims directly
    public UserPrincipal(String username, String password, String name, Users.Role role) {
        this.user = null; // no Users entity available here
        this.username = username;
        this.password = password;
        this.name = name;
        this.role = role;
    }

    // Add this getter to access the full Users entity
    public Users getUser() {
        return this.user;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return role != null
                ? Collections.singleton(new SimpleGrantedAuthority("ROLE_" + role.name()))
                : Collections.emptySet();
    }

    @Override
    public String getPassword() {
        return password;
    }

    public String getName() {
        return name;
    }

    public Users.Role getRole() {
        return role;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
