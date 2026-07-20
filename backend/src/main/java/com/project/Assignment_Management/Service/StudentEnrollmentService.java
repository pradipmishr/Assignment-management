package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.CourseDTO;
import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.StudentEnrollment;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.CourseRepository;
import com.project.Assignment_Management.Repository.StudentEnrollmentRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
public class StudentEnrollmentService {

    private final CourseRepository courseRepository;
    private final StudentEnrollmentRepository studentEnrollmentRepository;

    public StudentEnrollmentService(CourseRepository courseRepository,
                                    StudentEnrollmentRepository studentEnrollmentRepository) {
        this.courseRepository = courseRepository;
        this.studentEnrollmentRepository = studentEnrollmentRepository;
    }

    public void autoEnrollStudentBySemester(Users student) {
        if (student == null || student.getSemester() == null) return;

        // If your Users.semester is String, convert safely
        int sem;
        try {
            sem = Integer.parseInt(student.getSemester().trim());
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid semester: " + student.getSemester());
        }

        List<Course> semesterCourses = courseRepository.findBySemester(sem);

        for (Course course : semesterCourses) {
            boolean alreadyEnrolled = studentEnrollmentRepository
                    .existsByStudentIdAndCourseId(student.getId(), course.getId());

            if (!alreadyEnrolled) {
                StudentEnrollment se = new StudentEnrollment();
                se.setStudent(student);
                se.setCourse(course);
                studentEnrollmentRepository.save(se);
            }
        }
    }public List<CourseDTO> getCoursesByStudent(Long studentId) {
        return studentEnrollmentRepository.findByStudentId(studentId)
                .stream()
                .map(enrollment -> {
                    Course c = enrollment.getCourse();
                    return new CourseDTO(
                            c.getId(),
                            c.getCode(),
                            c.getCourseName(),
                            c.getDescription(),
                            c.getSemester()
                    );
                })
                .toList();
    }

}

