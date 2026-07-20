package com.project.Assignment_Management.Controller;

import com.project.Assignment_Management.DTO.*;
import com.project.Assignment_Management.Model.*;
import com.project.Assignment_Management.Service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
@RequiredArgsConstructor
@RestController
@RequestMapping("/student")
public class StudentController {
    private final EventService eventService;
    private final SubmissionService submissionService;
    private final AssignmentQueryService assignmentQueryService;
    private final StudentEnrollmentService studentEnrollmentService;
    private final TimesheetService timesheetService;
    private final StudentService studentService;
    private final StudyMaterialsService studyMaterialsService;


    @GetMapping("/overview")
    public ResponseEntity<StudentOverviewDTO> getOverview(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Users student = principal.getUser();
        return ResponseEntity.ok(studentService.getOverview(student.getId()));
    }


    @GetMapping("/courses")
    public ResponseEntity<List<CourseDTO>> getStudentCourses(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Users student = principal.getUser();

        if (student == null) {
            return ResponseEntity.status(401).build();
        }

        List<CourseDTO> courses = studentEnrollmentService.getCoursesByStudent(student.getId());

        return ResponseEntity.ok(courses);
    }

    @GetMapping("/courses/{courseCode}/assignments")
    public ResponseEntity<List<AssignmentListDTO>> getAssignmentsForCourse(
            @PathVariable String courseCode,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Users student = principal.getUser();

        List<Assignment> assignments =
                assignmentQueryService.getAssignmentsForStudent(courseCode, student);

        List<AssignmentListDTO> response = assignments.stream().map(a -> {
            AssignmentListDTO dto = new AssignmentListDTO();
            dto.setId(a.getId());
            dto.setTitle(a.getTitle());
            dto.setDescription(a.getDescription());
            dto.setDueDate(a.getDueDate().toString());
            dto.setTeacherName(a.getTeacher().getName());
            dto.setFileUrl(a.getTeacherFileUrl());
            return dto;
        }).toList();

        return ResponseEntity.ok(response);
    }



    @PostMapping(value = "/assignments/{assignmentId}/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<SubmissionResponseDTO> submitAssignment(
            @PathVariable Long assignmentId,
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Users student = principal.getUser();
        Submission submission = submissionService.saveSubmission(assignmentId, student, file);


        SubmissionResponseDTO dto = new SubmissionResponseDTO();
        dto.setId(submission.getId());
        dto.setAssignmentId(submission.getAssignment().getId());
        dto.setStudentName(submission.getStudent().getName());
        dto.setSubmissionDate(submission.getSubmissionDate().toString());
        dto.setFileUrl(submission.getSubmissionFile());

        return ResponseEntity.ok(dto);
    }

    @GetMapping("/courses/{courseCode}/assignments/{assignmentId}/submission")
    public ResponseEntity<?> getMySubmission(
            @PathVariable String courseCode,
            @PathVariable Long assignmentId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users student = principal.getUser();

            StudentSubmissionDTO dto =
                    submissionService.getMySubmission(courseCode, assignmentId, student);

            return ResponseEntity.ok(dto);

        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    @GetMapping("/courses/{courseCode}/study-materials")
    public ResponseEntity<List<StudyMaterialsResponseDTO>> getStudyMaterialsForStudent(
            @PathVariable String courseCode,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Users student = principal.getUser();

        String normalizedCode = courseCode == null ? null : courseCode.trim().toUpperCase();

        List<StudyMaterials> materials =
                studyMaterialsService.getStudyMaterialsForStudent(normalizedCode, student);

        List<StudyMaterialsResponseDTO> dtos = materials.stream().map(this::toDto).toList();

        return ResponseEntity.ok(dtos);
    }

    private StudyMaterialsResponseDTO toDto(StudyMaterials m) {
        StudyMaterialsResponseDTO dto = new StudyMaterialsResponseDTO();
        dto.setId(m.getId());
        dto.setTitle(m.getTitle());
        dto.setDescription(m.getDescription());
        dto.setTeacherName(
                m.getTeacher() != null ? m.getTeacher().getName() : null
        );
        dto.setFileUrl(m.getTeacherFileUrl());
        dto.setCreatedAt(
                m.getCreatedAt() != null ? m.getCreatedAt().toString() : null
        );
        return dto;
    }

    @GetMapping("/events")
    public ResponseEntity<List<EventResponseDTO>> listEvents() {
        return ResponseEntity.ok(eventService.listAllNewestFirst());
    }

    @GetMapping("/timesheets")
    public ResponseEntity<List<Timesheet>> listTimesheets() {
        return ResponseEntity.ok(timesheetService.listTimesheets());
    }


}
