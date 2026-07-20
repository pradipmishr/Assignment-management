package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.Model.Assignment;
import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.*;
import jakarta.transaction.Transactional;
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final CourseRepository courseRepository;
    private final TeacherEnrollmentRepository teacherEnrollmentRepository;
    private final SupabaseStorageService supabaseStorageService;

    public Assignment createAssignment(String title, String description, LocalDate dueDate,
                                       String courseCode, Users teacher, MultipartFile file) {

        // normalize code
        String code = courseCode == null ? null : courseCode.trim().toUpperCase();

        Course course = courseRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Course not found with code: " + code));

        Long courseId = course.getId();

        boolean isTeacherEnrolled =
                teacherEnrollmentRepository.existsByTeacherIdAndCourseId(teacher.getId(), courseId);

        if (!isTeacherEnrolled) {
            throw new RuntimeException("You are not authorized to create assignments for this course");
        }

        Assignment assignment = Assignment.builder()
                .title(title)
                .description(description)
                .dueDate(dueDate)
                .teacher(teacher)
                .course(course)
                .build();

        assignment = assignmentRepository.save(assignment);

        if (file != null && !file.isEmpty()) {
            String fileUrl = supabaseStorageService.uploadTeacherFile(file, courseId, assignment.getId());
            assignment.setTeacherFileUrl(fileUrl);
            assignmentRepository.save(assignment);
        }

        return assignment;
    }

    public List<Assignment> getAssignmentsByTeacherAndCourse(
            Long teacherId,
            String courseCode
    ) {
        // validate course exists
        Course course = courseRepository.findByCode(courseCode)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // security check: teacher must teach this course
        boolean teaches = teacherEnrollmentRepository
                .existsByTeacherIdAndCourseId(teacherId, course.getId());

        if (!teaches) {
            throw new RuntimeException("You are not assigned to this course");
        }

        return assignmentRepository
                .findByTeacherIdAndCourse_CodeOrderByCreatedAtDesc(teacherId, courseCode);
    }

    @Transactional
    public Assignment updateAssignment(
            Long assignmentId,
            String courseCode,
            String title,
            String description,
            LocalDate dueDate,
            MultipartFile file,
            Users teacher
    ) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        // Ownership check
        if (!assignment.getTeacher().getId().equals(teacher.getId())) {
            throw new RuntimeException("You are not allowed to edit this assignment");
        }

        //Course check (extra safety)
        if (!assignment.getCourse().getCode().equals(courseCode)) {
            throw new RuntimeException("Assignment does not belong to this course");
        }

        // Update fields only if provided
        if (title != null) assignment.setTitle(title);
        if (description != null) assignment.setDescription(description);
        if (dueDate != null) assignment.setDueDate(dueDate);

        // Optional file replacement
        if (file != null && !file.isEmpty()) {
            String fileUrl = supabaseStorageService.uploadTeacherFile(
                    file,
                    assignment.getCourse().getId(),
                    assignment.getId()
            );
            assignment.setTeacherFileUrl(fileUrl);
        }

        return assignmentRepository.save(assignment);
    }


}
