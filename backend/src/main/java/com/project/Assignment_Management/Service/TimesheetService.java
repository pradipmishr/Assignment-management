
package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.Model.Timesheet;
import com.project.Assignment_Management.Repository.TimesheetRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class TimesheetService {

    private final TimesheetRepository timesheetRepository;
    private final SupabaseStorageService supabaseStorageService;

    public TimesheetService(TimesheetRepository timesheetRepository,
                            SupabaseStorageService supabaseStorageService) {
        this.timesheetRepository = timesheetRepository;
        this.supabaseStorageService = supabaseStorageService;
    }

    public Timesheet createTimesheet(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Timesheet file is required");
        }
        String filename = file.getOriginalFilename();
        if (filename != null && filename.endsWith(".exe")) {
            throw new IllegalArgumentException("Executable files are not allowed");
        }

        String fileUrl = supabaseStorageService.uploadTimesheetFile(file);

        Timesheet t = new Timesheet();
        t.setImageUrl(fileUrl); // you may rename this to fileUrl later
        return timesheetRepository.save(t);
    }


    public List<Timesheet> listTimesheets() {
        return timesheetRepository.findAllByOrderByCreatedAtDesc();
    }

    public Timesheet updateTimesheet(Long id, MultipartFile file) {
        Timesheet t = timesheetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Timesheet not found with id " + id));

        if (file != null && !file.isEmpty()) {
            String fileUrl = supabaseStorageService.uploadTimesheetFile(file);
            t.setImageUrl(fileUrl); // rename to fileUrl later if you want
        }

        return timesheetRepository.save(t);
    }


    public void deleteTimesheet(Long id) {
        if (!timesheetRepository.existsById(id)) {
            throw new RuntimeException("Timesheet not found with id " + id);
        }
        timesheetRepository.deleteById(id);
    }
}
