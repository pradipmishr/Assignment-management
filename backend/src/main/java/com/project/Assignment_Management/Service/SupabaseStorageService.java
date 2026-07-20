package com.project.Assignment_Management.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Service
public class SupabaseStorageService {

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.service_key}")
    private String serviceKey;

    @Value("${supabase.bucket.events}")
    private String eventBucket;

    @Value("${supabase.bucket.assignments}")
    private String assignmentBucket;

    @Value("${supabase.bucket.timesheets}")
    private String timesheetBucket;


    private final RestTemplate rest = new RestTemplate();


    public String uploadEventImage(MultipartFile file) {
        try {
            String safeName = UUID.randomUUID() + "-" + file.getOriginalFilename();
            String objectPath = "events/" + safeName;
            return uploadFile(file, eventBucket, objectPath);
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload event image", e);
        }
    }

    public String uploadTeacherFile(MultipartFile file, Long courseId, Long assignmentId) {
        String objectPath = String.format(
                "teacher-files/course_%d/assignment_%d/%s",
                courseId, assignmentId, file.getOriginalFilename()
        );
        return uploadFile(file, assignmentBucket, objectPath);
    }

    public String uploadStudentFile(MultipartFile file, Long courseId, Long assignmentId, Long studentId) {
        String objectPath = String.format(
                "submissions/course_%d/assignment_%d/student_%d/%s",
                courseId, assignmentId, studentId, file.getOriginalFilename()
        );
        return uploadFile(file, assignmentBucket, objectPath);
    }



    private String uploadFile(MultipartFile file, String bucketName, String objectPath) {
        try {
            String uploadUrl = supabaseUrl + "/storage/v1/object/" + bucketName + "/" + objectPath;

            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + serviceKey);
            headers.set("apikey", serviceKey);
            headers.setContentType(MediaType.parseMediaType(file.getContentType()));

            HttpEntity<byte[]> request = new HttpEntity<>(file.getBytes(), headers);
            ResponseEntity<String> response = rest.exchange(uploadUrl, HttpMethod.POST, request, String.class);

            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new RuntimeException("Upload failed: " + response.getStatusCode() + " - " + response.getBody());
            }

            // Construct public URL
            return supabaseUrl + "/storage/v1/object/public/" + bucketName + "/" + objectPath;

        } catch (Exception e) {
            throw new RuntimeException("Error uploading file to Supabase", e);
        }
    }
    public String uploadTimesheetFile(MultipartFile file) {
        try {
            if (file == null || file.isEmpty()) {
                throw new IllegalArgumentException("File is empty");
            }

            String safeName = UUID.randomUUID() + "-" + file.getOriginalFilename();
            String objectPath = "timesheets/" + safeName;

            return uploadFile(file, timesheetBucket, objectPath);

        } catch (Exception e) {
            throw new RuntimeException("Failed to upload timesheet file", e);
        }
    }

    public String uploadTeacherStudyMaterialFile(MultipartFile file, Long courseId, Long materialId) {
        String objectPath = String.format(
                "teacher-files/course_%d/study-materials_%d/%s",
                courseId, materialId, file.getOriginalFilename()
        );
        return uploadFile(file, assignmentBucket, objectPath);
    }


    public String uploadResultFile(MultipartFile file, Long resultId) {
        String objectPath = String.format(
                "results_%d/%s",
                resultId,
                file.getOriginalFilename()
        );
        return uploadFile(file, "result", objectPath);
    }




}
