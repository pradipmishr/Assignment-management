package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.Model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByCourseId(Long courseId);


    List<Assignment> findByTeacherIdAndCourse_CodeOrderByCreatedAtDesc(
            Long teacherId,
            String courseCode
    );

    Optional<Assignment> findById(Long id);


}
