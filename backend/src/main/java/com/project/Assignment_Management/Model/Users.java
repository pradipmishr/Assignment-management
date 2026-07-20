package com.project.Assignment_Management.Model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.*;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data
public class Users {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false,unique = true)
    private String username;

    private String name;
    @Column(unique = true)
    private String rollNo;
    private String password;

    @Column(nullable = false, unique = true)
    private String email;

    private String batch;
    private String semester;

    @Enumerated(EnumType.STRING)
    private Role role = Role.STUDENT; // Default role is STUDENT

    private String teacherRole= "Professor"; // Default teacher role

    @OneToMany(mappedBy = "teacher", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TeacherEnrollment> teacherEnrollments = new ArrayList<>();

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<StudentEnrollment> studentEnrollments = new ArrayList<>();

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Submission> submissions = new ArrayList<>();



    public enum Role {
        ADMIN,
        TEACHER,
        STUDENT;
    }
}
