package com.project.Assignment_Management.Controller;

import com.project.Assignment_Management.DTO.*;
import com.project.Assignment_Management.Model.*;
import com.project.Assignment_Management.Service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/teacher")
@RequiredArgsConstructor
public class TeacherController {
    private final TeacherService teacherService;
    private final EventService eventService;
    private final AssignmentService assignmentService;
    private final TimesheetService timesheetService;
    private final SubmissionService submissionService;
    private final StudyMaterialsService studyMaterialsService;
    private final TeacherEnrollmentService teacherEnrollmentService;


    @GetMapping("/overview")
    public ResponseEntity<?> getDashboard() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Users loggedInTeacher = principal.getUser();

        if (loggedInTeacher == null) {
            return ResponseEntity
                    .status(401)
                    .body("Unauthorized: Teacher not logged in");
        }


        Long teacherId = loggedInTeacher.getId();
        TeacherDashboardDTO dashboardData = teacherService.getDashboardData(teacherId);

        return ResponseEntity.ok(dashboardData);
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseDTO>> getTeacherCourses(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Users teacher = principal.getUser();

        if (teacher == null) {
            return ResponseEntity.status(401).build();
        }

        List<CourseDTO> courses =
                teacherEnrollmentService.getCoursesByTeacher(teacher.getId());

        return ResponseEntity.ok(courses);
    }


    @GetMapping("/students")
public ResponseEntity<?> getStudentsByTeacher() {
    UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    Long teacherId = principal.getUser().getId();
    if (teacherId == null) {
        return ResponseEntity
                .status(401)
                .body("Unauthorized: Teacher not logged in");
    }
    List<TStudentDTO> students = teacherService.getStudentsForTeacher(teacherId);
    return ResponseEntity.ok(students);
    }
    @PostMapping(value = "/assignments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createAssignment(
            @RequestParam String title,
            @RequestParam String description,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueDate,
            @RequestParam String courseCode,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();
            Assignment assignment = assignmentService.createAssignment(title, description, dueDate, courseCode, teacher, file);

            AssignmentResponseDTO dto = new AssignmentResponseDTO();
            dto.setId(assignment.getId());
            dto.setTitle(assignment.getTitle());
            dto.setDescription(assignment.getDescription());
            dto.setDueDate(assignment.getDueDate().toString());
            dto.setTeacherName(assignment.getTeacher().getName());
            dto.setFileUrl(assignment.getTeacherFileUrl());

            return ResponseEntity.ok(dto);

        } catch (RuntimeException ex) {
            // 403 with message in body
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    @GetMapping("/courses/{courseCode}/assignments")
    public ResponseEntity<List<AssignmentListDTO>> getAssignmentsForCourse(
            @PathVariable String courseCode,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Users teacher = principal.getUser();
        List<Assignment> assignments =
                assignmentService.getAssignmentsByTeacherAndCourse(
                        teacher.getId(),
                        courseCode
                );
        List<AssignmentListDTO> response = assignments.stream().map(a -> {
            AssignmentListDTO dto = new AssignmentListDTO();
            dto.setId(a.getId()); // internal use only
            dto.setTitle(a.getTitle());
            dto.setDescription(a.getDescription());
            dto.setDueDate(a.getDueDate().toString());
            dto.setTeacherName(teacher.getName());
            dto.setFileUrl(a.getTeacherFileUrl());
            return dto;
        }).toList();
        return ResponseEntity.ok(response);
    }

    @PutMapping(
            value = "/courses/{courseCode}/assignments/{assignmentId}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> updateAssignment(
            @PathVariable String courseCode,
            @PathVariable Long assignmentId,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueDate,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();

            Assignment updated = assignmentService.updateAssignment(
                    assignmentId,
                    courseCode,
                    title,
                    description,
                    dueDate,
                    file,
                    teacher
            );

            AssignmentResponseDTO dto = new AssignmentResponseDTO();
            dto.setId(updated.getId());
            dto.setTitle(updated.getTitle());
            dto.setDescription(updated.getDescription());
            dto.setDueDate(updated.getDueDate().toString());
            dto.setTeacherName(updated.getTeacher().getName());
            dto.setFileUrl(updated.getTeacherFileUrl());

            return ResponseEntity.ok(dto);

        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    @GetMapping("/courses/{courseCode}/assignments/{assignmentId}/submissions")
    public ResponseEntity<?> getSubmissionsForAssignment(
            @PathVariable String courseCode,
            @PathVariable Long assignmentId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();

            List<TeacherSubmissionDTO> submissions =
                    submissionService.getSubmissionsForAssignment(
                            courseCode,
                            assignmentId,
                            teacher
                    );

            return ResponseEntity.ok(submissions);

        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    @PutMapping("/submissions/{submissionId}/grade")
    public ResponseEntity<?> gradeSubmission(
            @PathVariable Long submissionId,
            @RequestBody GradeSubmissionDTO dto,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();
            Submission updated = submissionService.gradeSubmission(submissionId, dto, teacher);
            return ResponseEntity.ok("Submission graded successfully");
        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }


    @PostMapping(value = "/courses/{courseCode}/study-materials", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createStudyMaterial(
            @PathVariable String courseCode,
            @RequestParam String title,
            @RequestParam String description,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();

            StudyMaterials material = studyMaterialsService.createStudyMaterial(
                    title, description, courseCode, teacher, file
            );

            StudyMaterialsResponseDTO dto = new StudyMaterialsResponseDTO();
            dto.setId(material.getId());
            dto.setTitle(material.getTitle());
            dto.setDescription(material.getDescription());
            dto.setTeacherName(material.getTeacher().getName());
            dto.setFileUrl(material.getTeacherFileUrl());
            dto.setCreatedAt(material.getCreatedAt().toString());

            return ResponseEntity.ok(dto);

        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    // GET: teacher fetches their posted study materials for a course
    @GetMapping("/courses/{courseCode}/study-materials")
    public ResponseEntity<?> getMyStudyMaterials(
            @PathVariable String courseCode,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();
            List<StudyMaterials> materials =
                    studyMaterialsService.getStudyMaterialsByTeacherAndCourse(teacher.getId(), courseCode);

            List<StudyMaterialsResponseDTO> dtos = materials.stream().map(m -> {
                StudyMaterialsResponseDTO dto = new StudyMaterialsResponseDTO();
                dto.setId(m.getId());
                dto.setTitle(m.getTitle());
                dto.setDescription(m.getDescription());
                dto.setTeacherName(m.getTeacher() != null ? m.getTeacher().getName() : null);
                dto.setFileUrl(m.getTeacherFileUrl());
                dto.setCreatedAt(m.getCreatedAt() != null ? m.getCreatedAt().toString() : null);
                return dto;
            }).toList();

            return ResponseEntity.ok(dtos);

        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    // UPDATE: teacher updates their study material (optionally file)
    @PutMapping(value = "/courses/{courseCode}/study-materials/{materialId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateStudyMaterial(
            @PathVariable String courseCode,
            @PathVariable Long materialId,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String description,
            @RequestPart(value = "file", required = false) MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();

            StudyMaterials updated = studyMaterialsService.updateStudyMaterial(
                    materialId, courseCode, title, description, file, teacher
            );

            StudyMaterialsResponseDTO dto = new StudyMaterialsResponseDTO();
            dto.setId(updated.getId());
            dto.setTitle(updated.getTitle());
            dto.setDescription(updated.getDescription());
            dto.setTeacherName(updated.getTeacher() != null ? updated.getTeacher().getName() : null);
            dto.setFileUrl(updated.getTeacherFileUrl());
            dto.setCreatedAt(updated.getCreatedAt() != null ? updated.getCreatedAt().toString() : null);

            return ResponseEntity.ok(dto);

        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    // DELETE: teacher deletes their study material
    @DeleteMapping("/courses/{courseCode}/study-materials/{materialId}")
    public ResponseEntity<?> deleteStudyMaterial(
            @PathVariable String courseCode,
            @PathVariable Long materialId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        try {
            Users teacher = principal.getUser();

            studyMaterialsService.deleteStudyMaterial(materialId, courseCode, teacher);

            return ResponseEntity.ok("Study material deleted successfully");

        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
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
