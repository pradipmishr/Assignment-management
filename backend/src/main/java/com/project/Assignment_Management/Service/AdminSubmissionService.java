package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.*;
import com.project.Assignment_Management.Model.Assignment;
import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.Submission;
import com.project.Assignment_Management.Repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminSubmissionService {

    private final SubmissionRepository submissionRepository;

    public AdminSemesterSubmissionsDTO getSubmissionsGroupedBySemester(Integer semester) {

        List<Submission> submissions = submissionRepository.findAllForSemesterWithJoins(semester);

        // Group: courseCode -> assignmentId -> submissions
        Map<String, Map<Long, List<Submission>>> grouped =
                submissions.stream().collect(
                        Collectors.groupingBy(
                                s -> s.getAssignment().getCourse().getCode(),
                                LinkedHashMap::new,
                                Collectors.groupingBy(
                                        s -> s.getAssignment().getId(),
                                        LinkedHashMap::new,
                                        Collectors.toList()
                                )
                        )
                );

        List<CourseGroupDTO> courseGroups = new ArrayList<>();

        for (Map.Entry<String, Map<Long, List<Submission>>> courseEntry : grouped.entrySet()) {
            String courseCode = courseEntry.getKey();
            Map<Long, List<Submission>> assignmentsMap = courseEntry.getValue();

            // Any submission in this course has same course entity
            Course course = assignmentsMap.values().iterator().next().get(0).getAssignment().getCourse();
            String courseName = course.getCourseName();

            List<AssignmentGroupDTO> assignmentGroups = new ArrayList<>();

            for (Map.Entry<Long, List<Submission>> assignmentEntry : assignmentsMap.entrySet()) {
                Long assignmentId = assignmentEntry.getKey();
                List<Submission> subsForAssignment = assignmentEntry.getValue();

                Assignment a = subsForAssignment.get(0).getAssignment();

                String teacherName = (a.getTeacher() != null) ? a.getTeacher().getName() : null;

                List<SubmissionItemDTO> submissionItems = subsForAssignment.stream()
                        .map(s -> new SubmissionItemDTO(
                                s.getId(),
                                s.getStudent() != null ? s.getStudent().getName() : null,
                                s.getStudent() != null ? s.getStudent().getRollNo() : null,
                                s.getSubmissionDate() != null ? s.getSubmissionDate().toString() : null,
                                s.getSubmissionFile(),
                                s.getGrade(),
                                s.getFeedback()
                        ))
                        .toList();

                int total = subsForAssignment.size();
                int graded = (int) subsForAssignment.stream().filter(s -> s.getGrade() != null).count();
                int pending = total - graded;

                assignmentGroups.add(new AssignmentGroupDTO(
                        a.getId(),
                        a.getTitle(),
                        a.getDueDate() != null ? a.getDueDate().toString() : null,
                        teacherName,
                        total,
                        graded,
                        pending,
                        submissionItems
                ));
            }

            courseGroups.add(new CourseGroupDTO(courseCode, courseName, assignmentGroups));
        }

        return new AdminSemesterSubmissionsDTO(semester, courseGroups);
    }
}
