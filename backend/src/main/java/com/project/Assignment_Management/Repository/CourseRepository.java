package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.Model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findBySemester(Integer semester);
    Optional<Course> findByCode(String code);
    boolean existsByCode(String code);
}
