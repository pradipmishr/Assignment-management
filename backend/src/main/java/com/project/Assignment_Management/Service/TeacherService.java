package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.AssignmentRequestDTO;
import com.project.Assignment_Management.DTO.TStudentDTO;
import org.springframework.stereotype.Service;
import com.project.Assignment_Management.Model.*;
import com.project.Assignment_Management.Repository.*;
import com.project.Assignment_Management.DTO.TeacherDashboardDTO;
import lombok.RequiredArgsConstructor;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final UsersRepository usersRepository;
    private final TeacherEnrollmentRepository teacherEnrollmentRepository;
    private final StudentEnrollmentRepository studentEnrollmentRepository;
    private final CourseRepository courseRepository;
    private final AssignmentRepository assignmentRepository;


    public TeacherDashboardDTO getDashboardData(Long teacherId) {
        Users teacher = usersRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        List<TeacherEnrollment> teacherEnrollments =
                teacherEnrollmentRepository.findByTeacherId(teacherId);

        // enrolled course codes
        List<String> courseCodes = teacherEnrollments.stream()
                .map(te -> te.getCourse().getCode())
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        Set<String> assignedClasses = new HashSet<>();
        List<TeacherDashboardDTO.SubjectInfo> subjects = new ArrayList<>();

        for (TeacherEnrollment enrollment : teacherEnrollments) {
            Course course = enrollment.getCourse();

            List<StudentEnrollment> studentEnrollments =
                    studentEnrollmentRepository.findByCourseId(course.getId());

            Set<String> years = studentEnrollments.stream()
                    .map(e -> e.getStudent().getSemester())
                    .filter(Objects::nonNull)
                    .collect(Collectors.toSet());

            assignedClasses.addAll(years);

            subjects.add(new TeacherDashboardDTO.SubjectInfo(
                    course.getCode(),
                    course.getCourseName(),
                    String.join("/", years)
            ));
        }

        TeacherDashboardDTO dto = new TeacherDashboardDTO();
        dto.setName(teacher.getName());
        dto.setEmail(teacher.getEmail());
        dto.setTeacherRole(teacher.getTeacherRole());
        dto.setTotalSubjects(teacherEnrollments.size());
        dto.setCourseCodes(courseCodes); // <-- make sure this field exists in DTO
        dto.setAssignedClasses(new ArrayList<>(assignedClasses));
        dto.setAssignedSubjects(subjects);

        return dto;
    }


    public List<TStudentDTO> getStudentsForTeacher(Long teacherId) {
        return studentEnrollmentRepository.findStudentsByTeacherId(teacherId);
    }

    public Assignment createAssignment(AssignmentRequestDTO dto) {
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found with ID: " + dto.getCourseId()));

        Assignment assignment = new Assignment();
        assignment.setTitle(dto.getTitle());
        assignment.setDescription(dto.getDescription());
        assignment.setDueDate(dto.getDueDate());
        assignment.setCourse(course);

        return assignmentRepository.save(assignment);
    }

}

