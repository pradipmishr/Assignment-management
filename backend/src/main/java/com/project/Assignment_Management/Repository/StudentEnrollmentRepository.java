package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.DTO.TStudentDTO;
import com.project.Assignment_Management.Model.StudentEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentEnrollmentRepository extends JpaRepository<StudentEnrollment, Long> {

    // Find all student enrollments for a specific course
    List<StudentEnrollment> findByCourseId(Long courseId);

    // Optionally: find all courses a student is enrolled in
    List<StudentEnrollment> findByStudentId(Long studentId);

    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);

    @Query("""
    SELECT DISTINCT new com.project.Assignment_Management.DTO.TStudentDTO(
        s.id,
        s.name,
        s.rollNo,
        s.batch,
        s.semester,
        s.email,
        s.username
    )
    FROM StudentEnrollment se
    JOIN se.student s
    WHERE se.course.id IN (
        SELECT te.course.id
        FROM TeacherEnrollment te
        WHERE te.teacher.id = :teacherId
    )
""")
    List<TStudentDTO> findStudentsByTeacherId(Long teacherId);

}

