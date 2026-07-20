package com.project.Assignment_Management.Model;


import jakarta.persistence.*;
import lombok.Data;


import java.time.LocalDateTime;

@Entity
@Data
@Table(
        name = "teacher_enrollment",
        uniqueConstraints = @UniqueConstraint(columnNames = {"teacher_id", "course_id"})
)
public class TeacherEnrollment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    @JoinColumn(name = "teacher_id", referencedColumnName = "id", nullable = false) // Foreign key reference to Student
    private Users teacher;
    @ManyToOne
    @JoinColumn(name = "course_id", referencedColumnName = "id", nullable = false) // Foreign key reference to Course
    private Course course;

    @Column(updatable = false)
    private LocalDateTime enrolled_date = LocalDateTime.now();

}
