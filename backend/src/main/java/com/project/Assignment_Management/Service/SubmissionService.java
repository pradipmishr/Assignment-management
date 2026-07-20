package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.GradeSubmissionDTO;
import com.project.Assignment_Management.DTO.TeacherSubmissionDTO;
import com.project.Assignment_Management.Model.Assignment;
import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.Submission;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.project.Assignment_Management.DTO.StudentSubmissionDTO;
import java.time.LocalDateTime;
import java.util.List;
import java.time.LocalDate;


@Service
@RequiredArgsConstructor
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final StudentEnrollmentRepository studentEnrollmentRepository;
    private final SupabaseStorageService supabaseStorageService;
    private final UsersRepository usersRepository;
    private final CourseRepository courseRepository;
    private final TeacherEnrollmentRepository teacherEnrollmentRepository;


    @Transactional
    public Submission saveSubmission(Long assignmentId, Users student, MultipartFile file) {

        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        // DEADLINE CHECK (NEW)
        if (LocalDate.now().isAfter(assignment.getDueDate())) {
            throw new RuntimeException("Submission deadline has passed");
        }

        Long courseId = assignment.getCourse().getId();
        boolean enrolled = studentEnrollmentRepository
                .existsByStudentIdAndCourseId(student.getId(), courseId);

        if (!enrolled) {
            throw new RuntimeException("You are not enrolled in this course");
        }

        Users persistentStudent = usersRepository.findById(student.getId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        String fileUrl = supabaseStorageService.uploadStudentFile(
                file,
                courseId,
                assignment.getId(),
                student.getId()
        );

        Submission submission = new Submission();
        submission.setAssignment(assignment);
        submission.setStudent(persistentStudent);
        submission.setSubmissionFile(fileUrl);
        submission.setSubmissionDate(LocalDateTime.now());

        return submissionRepository.save(submission);
    }

    public List<TeacherSubmissionDTO> getSubmissionsForAssignment(
            String courseCode,
            Long assignmentId,
            Users teacher
    ) {
        Course course = courseRepository.findByCode(courseCode.toUpperCase())
                .orElseThrow(() -> new RuntimeException("Course not found"));

        boolean teachesCourse = teacherEnrollmentRepository
                .existsByTeacherIdAndCourseId(teacher.getId(), course.getId());

        if (!teachesCourse) {
            throw new RuntimeException("You are not assigned to this course");
        }

        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        if (!assignment.getCourse().getId().equals(course.getId())) {
            throw new RuntimeException("Assignment does not belong to this course");
        }

        return submissionRepository.findSubmissionsByAssignmentId(assignmentId);
    }

    @Transactional
    public Submission gradeSubmission(Long submissionId, GradeSubmissionDTO dto, Users teacher) {

        if (teacher == null) {
            throw new RuntimeException("Unauthorized");
        }

        boolean allowed = submissionRepository.isSubmissionOwnedByTeacher(submissionId, teacher.getId());
        if (!allowed) {
            throw new RuntimeException("You are not authorized to grade this submission");
        }

        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found with id " + submissionId));

        if (dto.getGrade() != null) {
            submission.setGrade(dto.getGrade());
        }
        if (dto.getFeedback() != null) {
            submission.setFeedback(dto.getFeedback());
        }

        return submissionRepository.save(submission);
    }


    public StudentSubmissionDTO getMySubmission(
            String courseCode,
            Long assignmentId,
            Users student
    ) {
        Course course = courseRepository.findByCode(courseCode.toUpperCase())
                .orElseThrow(() -> new RuntimeException("Course not found"));

        boolean enrolled = studentEnrollmentRepository
                .existsByStudentIdAndCourseId(student.getId(), course.getId());

        if (!enrolled) {
            throw new RuntimeException("You are not enrolled in this course");
        }

        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        if (!assignment.getCourse().getId().equals(course.getId())) {
            throw new RuntimeException("Assignment does not belong to this course");
        }

        Submission submission = submissionRepository
                .findTopByAssignmentAndStudentOrderBySubmissionDateDesc(assignment, student)
                .orElseThrow(() -> new RuntimeException("You have not submitted this assignment"));


        return new StudentSubmissionDTO(
                submission.getId(),
                submission.getSubmissionFile(),
                submission.getSubmissionDate(),
                submission.getGrade(),
                submission.getFeedback()
        );
    }

}
