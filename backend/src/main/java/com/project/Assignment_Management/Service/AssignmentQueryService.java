package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.Model.Assignment;
import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.AssignmentRepository;
import com.project.Assignment_Management.Repository.CourseRepository;
import com.project.Assignment_Management.Repository.StudentEnrollmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AssignmentQueryService {

    private final AssignmentRepository assignmentRepository;
    private final StudentEnrollmentRepository studentEnrollmentRepository;
    private final CourseRepository courseRepository;

    public List<Assignment> getAssignmentsForStudent(String courseCode, Users student) {

        String code = courseCode.trim().toUpperCase();

        Course course = courseRepository.findByCode(code)
                .orElseThrow(() ->
                        new RuntimeException("Course not found with code: " + code)
                );

        boolean enrolled = studentEnrollmentRepository
                .existsByStudentIdAndCourseId(student.getId(), course.getId());

        if (!enrolled) {
            throw new RuntimeException("You are not enrolled in this course");
        }

        return assignmentRepository.findByCourseId(course.getId());
    }

}
