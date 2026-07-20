package com.project.Assignment_Management.Service;


import com.project.Assignment_Management.DTO.CourseDTO;
import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.TeacherEnrollment;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.CourseRepository;
import com.project.Assignment_Management.Repository.TeacherEnrollmentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
@Transactional
@RequiredArgsConstructor
public class TeacherEnrollmentService {

    private final TeacherEnrollmentRepository teacherEnrollmentRepository;
    private final CourseRepository courseRepository;



    public void addCoursesByCode(Users teacher, List<String> courseCodes) {
        if (teacher == null || teacher.getId() == null) {
            throw new IllegalArgumentException("Teacher must be saved before assigning courses.");
        }
        if (courseCodes == null || courseCodes.isEmpty()) return;

        for (String rawCode : courseCodes) {
            String code = normalizeCode(rawCode);

            Course course = courseRepository.findByCode(code)
                    .orElseThrow(() -> new RuntimeException("Course not found with code: " + code));

            boolean already = teacherEnrollmentRepository.existsByTeacherIdAndCourseId(
                    teacher.getId(), course.getId()
            );

            if (!already) {
                TeacherEnrollment te = new TeacherEnrollment();
                te.setTeacher(teacher);
                te.setCourse(course);
                teacherEnrollmentRepository.save(te);
            }
        }
    }

    // Replace the teacher's enrollments with exactly the provided Course codes
    @Transactional
    public void replaceCoursesByCode(Users teacher, List<String> courseCodes) {

        Long teacherId = teacher.getId();

        // 1) DELETE all existing rows first (DB-level)
        teacherEnrollmentRepository.deleteAllByTeacherId(teacherId);
        teacherEnrollmentRepository.flush(); // forces delete to hit DB now

        // 2) Deduplicate + normalize codes
        List<String> uniqueCodes = (courseCodes == null) ? List.of() :
                courseCodes.stream()
                        .filter(Objects::nonNull)
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .distinct()
                        .toList();

        // 3) Insert fresh enrollments
        for (String code : uniqueCodes) {
            Course course = courseRepository.findByCode(code)
                    .orElseThrow(() -> new RuntimeException("Course not found with code: " + code));

            TeacherEnrollment te = new TeacherEnrollment();
            te.setTeacher(teacher);   // teacher is fine here (has id)
            te.setCourse(course);

            teacherEnrollmentRepository.save(te);
        }
    }
    public List<CourseDTO> getCoursesByTeacher(Long teacherId) {

        List<TeacherEnrollment> enrollments =
                teacherEnrollmentRepository.findByTeacherId(teacherId);

        return enrollments.stream()
                .map(enrollment -> {
                    Course course = enrollment.getCourse();
                    return new CourseDTO(
                            course.getId(),
                            course.getCode(),
                            course.getCourseName(),
                            course.getDescription(),
                            course.getSemester()
                    );
                })
                .toList();
    }

    private String normalizeCode(String code) {
        if (code == null) throw new IllegalArgumentException("Course code cannot be null");
        return code.trim().toUpperCase();
    }
}
