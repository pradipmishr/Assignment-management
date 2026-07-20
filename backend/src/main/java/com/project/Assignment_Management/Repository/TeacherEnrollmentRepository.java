package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.Model.TeacherEnrollment;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TeacherEnrollmentRepository extends JpaRepository<TeacherEnrollment, Long> {

    // Find all teacher enrollments for a specific teacher
    List<TeacherEnrollment> findByTeacherId(Long teacherId);

    // Optionally: find all enrollments for a course
    List<TeacherEnrollment> findByCourseId(Long courseId);

    boolean existsByTeacherIdAndCourseId(Long teacherId, Long courseId);

    @Modifying
    @Query("DELETE FROM TeacherEnrollment te WHERE te.teacher.id = :teacherId")
    void deleteAllByTeacherId(@Param("teacherId") Long teacherId);



}
