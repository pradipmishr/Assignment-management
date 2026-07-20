
package com.project.Assignment_Management.Controller;

import com.project.Assignment_Management.Model.Timesheet;
import com.project.Assignment_Management.Service.TimesheetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RequiredArgsConstructor
@RestController
public class TimesheetController {

    private final TimesheetService timesheetService;

    // Admin only: upload timesheet image
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(value = "/admin/timesheets", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Timesheet> uploadTimesheet(@RequestPart("file") MultipartFile file) {
        return ResponseEntity.ok(timesheetService.createTimesheet(file));
    }


    // GetMapping is in own controllers!!

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping(value = "/admin/timesheets/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Timesheet> updateTimesheet(
            @PathVariable Long id,
            @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        return ResponseEntity.ok(timesheetService.updateTimesheet(id, file));
    }

    // Optional: Admin only delete
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/admin/timesheets/{id}")
    public ResponseEntity<?> deleteTimesheet(@PathVariable Long id) {
        timesheetService.deleteTimesheet(id);
        return ResponseEntity.ok("Timesheet deleted");
    }
}
