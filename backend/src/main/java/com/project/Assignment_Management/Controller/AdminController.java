package com.project.Assignment_Management.Controller;

import com.project.Assignment_Management.DTO.*;
import com.project.Assignment_Management.Model.Timesheet;
import com.project.Assignment_Management.Model.UserPrincipal;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin")
public class AdminController {

    private final AdminService adminService;
    private final EventService eventService;
    private final TimesheetService timesheetService;
    private final AdminSubmissionService adminSubmissionService;
    @Autowired
    private AdminOverviewService overviewService;


    @GetMapping("/overview")
    public ResponseEntity<AdminOverviewDTO> getOverview(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }

        AdminOverviewDTO overview = overviewService.getOverview(userPrincipal);
        return ResponseEntity.ok(overview);
    }

    @GetMapping("/students")
    public ResponseEntity<List<StudentDTO>> getAllStudents() {
        return ResponseEntity.ok(adminService.getAllStudents());
    }
    @PostMapping("students/addStudent")
    public ResponseEntity<?> registerStudent(@RequestBody Users user) {
        try {
            String message = adminService.addStudent(user);
            return ResponseEntity.ok(message);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("students/updateStudent/{id}")
    public ResponseEntity<?> updateStudent(@PathVariable Long id, @RequestBody UpdateUserDTO dto) {
        try {
            Users updatedUser = adminService.updateStudent(id, dto);
            return ResponseEntity.ok("User Updated!");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User not found with id " + id);
        }
    }
    @DeleteMapping("students/deleteStudent/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable Long id) {
        try {
            adminService.deleteStudent(id);
            return ResponseEntity.ok("User deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/teachers")
    public List<TeacherDTO> getTeachers() {
        return adminService.getAllTeachers();
    }

    @PostMapping("teachers/addTeacher")
    public ResponseEntity<?> registerTeacher(@RequestBody UpdateUserDTO dto) {
        try {
            String message = adminService.addTeacher(dto);
            return ResponseEntity.ok(message);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }


    @PutMapping("/teachers/updateTeacher/{id}")
    public ResponseEntity<?> updateTeacher(@PathVariable Long id,
                                           @RequestBody UpdateUserDTO dto) {
        try {
            adminService.updateTeacher(id, dto);
            return ResponseEntity.ok("Teacher Updated!");
        } catch (IllegalArgumentException e) {
            // role mismatch or validation error
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (RuntimeException e) {
            // real not found
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @DeleteMapping("teachers/deleteTeacher/{id}")
    public ResponseEntity<?> deleteTeacher(@PathVariable Long id) {
        try {
            adminService.deleteTeacher(id);
            return ResponseEntity.ok("User deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }



    @PostMapping(value = "/addEvents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EventResponseDTO> createEvent(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestPart(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        EventRequestDTO payload = new EventRequestDTO();
        payload.setTitle(title);
        payload.setDescription(description);

        var creator = principal.getUser();
        var dto = eventService.create(payload, image, creator, true);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/events")
    public ResponseEntity<List<EventResponseDTO>> listEvents() {
        return ResponseEntity.ok(eventService.listAllNewestFirst());
    }

    @PutMapping(value = "/events/{eventId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EventResponseDTO> updateEvent(
            @PathVariable Long eventId,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestPart(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        EventRequestDTO payload = new EventRequestDTO();
        payload.setTitle(title);
        payload.setDescription(description);

        var admin = principal.getUser();
        return ResponseEntity.ok(eventService.update(eventId, payload, image, admin));
    }

    @DeleteMapping("/events/{eventId}")
    public ResponseEntity<?> deleteEvent(
            @PathVariable Long eventId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        var admin = principal.getUser();
        eventService.delete(eventId, admin);
        return ResponseEntity.ok("Event deleted");
    }

    @GetMapping("/timesheets")
    public ResponseEntity<List<Timesheet>> listTimesheets() {
        return ResponseEntity.ok(timesheetService.listTimesheets());
    }

    @PostMapping("/addAdmin")
    public ResponseEntity<?> registerAdmin(@RequestBody Users user) {
        try {
            String msg = adminService.registerAdmin(user);
            return ResponseEntity.ok(msg);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @GetMapping("/submissions/semester/{semester}")
    public ResponseEntity<AdminSemesterSubmissionsDTO> getSemesterSubmissions(
            @PathVariable Integer semester
    ) {
        return ResponseEntity.ok(adminSubmissionService.getSubmissionsGroupedBySemester(semester));
    }


    @GetMapping("/admins")
    public ResponseEntity<?> getAllAdmins() {
        try {
            return ResponseEntity.ok(adminService.getAllAdmins());
        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    @PutMapping("/admins/{id}")
    public ResponseEntity<?> updateAdmin(@PathVariable Long id, @RequestBody UpdateUserDTO dto) {
        try {
            Users updated = adminService.updateAdmin(id, dto);
            return ResponseEntity.ok("Admin updated successfully: " + updated.getUsername());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }

    @DeleteMapping("/admins/{id}")
    public ResponseEntity<?> deleteAdmin(@PathVariable Long id) {
        try {
            adminService.deleteAdmin(id);
            return ResponseEntity.ok("Admin deleted successfully");
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (RuntimeException ex) {
            return ResponseEntity.status(403).body(ex.getMessage());
        }
    }


}
