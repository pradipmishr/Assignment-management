package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.CourseDTO;
import com.project.Assignment_Management.DTO.StudentOverviewDTO;
import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.StudentEnrollmentRepository;
import com.project.Assignment_Management.Repository.UsersRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentService {
    private final StudentEnrollmentRepository studentEnrollmentRepository;
    private final UsersRepository usersRepository;

    public List<CourseDTO> getCoursesByStudent(Long studentId) {
        return studentEnrollmentRepository.findByStudentId(studentId)
                .stream()
                .map(enrollment -> {
                    Course c = enrollment.getCourse();

                    CourseDTO dto = new CourseDTO();
                    dto.setId(c.getId());
                    dto.setCode(c.getCode());
                    dto.setName(c.getCourseName());
                    dto.setDescription(c.getDescription());
                    dto.setSemester(c.getSemester());

                    return dto;
                })
                .toList();
    }

    public StudentOverviewDTO getOverview(Long studentId) {
        Users student = usersRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (student.getRole() != Users.Role.STUDENT) {
            throw new RuntimeException("User is not a student");
        }

        int enrolledCoursesCount = student.getStudentEnrollments() == null
                ? 0
                : student.getStudentEnrollments().size();

        int submissionsCount = student.getSubmissions() == null
                ? 0
                : student.getSubmissions().size();

        return new StudentOverviewDTO(
                student.getName(),
                student.getUsername(),
                student.getRollNo(),
                student.getEmail(),
                student.getBatch(),
                student.getSemester(),
                enrolledCoursesCount,
                submissionsCount
        );
    }

}
