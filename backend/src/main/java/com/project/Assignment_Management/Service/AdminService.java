package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.DTO.AdminDTO;
import com.project.Assignment_Management.DTO.StudentDTO;
import com.project.Assignment_Management.DTO.TeacherDTO;
import com.project.Assignment_Management.DTO.UpdateUserDTO;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.UsersRepository;
import jakarta.persistence.Table;
import jakarta.transaction.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class AdminService {
    private UsersRepository usersRepository;
    private PasswordEncoder passwordEncoder;
    private StudentEnrollmentService studentEnrollmentService;
    private TeacherEnrollmentService teacherEnrollmentService;


    public AdminService(UsersRepository usersRepository,PasswordEncoder passwordEncoder, StudentEnrollmentService studentEnrollmentService, TeacherEnrollmentService teacherEnrollmentService) {
        this.usersRepository = usersRepository;
        this.passwordEncoder = passwordEncoder;
        this.studentEnrollmentService = studentEnrollmentService;
        this.teacherEnrollmentService = teacherEnrollmentService;
    }

    public String registerAdmin(Users user) {

        if (usersRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (usersRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(Users.Role.ADMIN);

        usersRepository.save(user);

        return "Admin registered successfully";
    }

    public List<StudentDTO> getAllStudents() {
        List<Users> users = usersRepository.findAllByRole(Users.Role.STUDENT);

        return users.stream()
                .map(user -> new StudentDTO(
                        user.getId(),
                        user.getName(),
                        user.getUsername(),
                        user.getEmail(),
                        user.getBatch(),
                        user.getRollNo(),
                        user.getSemester()
                ))
                .collect(Collectors.toList());
    }

    public String addStudent(Users user) {
        if (usersRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("User already exists with username: " + user.getUsername());
        }

        if (usersRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("User already exists with email: " + user.getEmail());
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(Users.Role.STUDENT);

        Users savedUser = usersRepository.save(user);
        studentEnrollmentService.autoEnrollStudentBySemester(user);

        return "User registered successfully: " + savedUser.getUsername();
    }

    public List<TeacherDTO> getAllTeachers() {
        List<Users> teachers = usersRepository.findAllTeachers();

        return teachers.stream()
                .map(teacher -> {

                    List<String> courseCodes = teacher.getTeacherEnrollments() == null
                            ? List.of()
                            : teacher.getTeacherEnrollments().stream()
                            .map(te -> te.getCourse().getCode())
                            .filter(Objects::nonNull)
                            .distinct()
                            .toList();

                    return new TeacherDTO(
                            teacher.getId(),
                            teacher.getName(),
                            teacher.getUsername(),
                            teacher.getEmail(),
                            teacher.getTeacherRole(),
                            courseCodes.size(),
                            courseCodes
                    );
                })
                .collect(Collectors.toList());
    }



    public String addTeacher(UpdateUserDTO dto) {

        if (usersRepository.existsByUsername(dto.getUsername())) {
            throw new IllegalArgumentException(
                    "User already exists with username: " + dto.getUsername()
            );
        }

        if (usersRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException(
                    "User already exists with email: " + dto.getEmail()
            );
        }

        Users user = new Users();
        user.setName(dto.getName());
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setBatch(dto.getBatch());
        user.setTeacherRole(dto.getTeacherRole());
        user.setRole(Users.Role.TEACHER);

        Users savedTeacher = usersRepository.save(user);

        // courses are OPTIONAL
        if (dto.getCourseCodes() != null && !dto.getCourseCodes().isEmpty()) {
            teacherEnrollmentService.replaceCoursesByCode(
                    savedTeacher,
                    dto.getCourseCodes()
            );
        }

        return "Teacher registered successfully: " + savedTeacher.getUsername();
    }



    public Users updateStudent(Long id, UpdateUserDTO dto) {
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id " + id));

        if (user.getRole() != Users.Role.STUDENT) {
            throw new IllegalArgumentException("User with ID " + id + " is not a student.");
        }

        // keep old semester to detect change
        String oldSemester = user.getSemester();

        if (dto.getUsername() != null) user.setUsername(dto.getUsername());
        if (dto.getEmail() != null) user.setEmail(dto.getEmail());
        if (dto.getPassword() != null) {
            String encodedPassword = passwordEncoder.encode(dto.getPassword());
            user.setPassword(encodedPassword);
        }
        if (dto.getBatch() != null) user.setBatch(dto.getBatch());
        if (dto.getName() != null) user.setName(dto.getName());
        if (dto.getRollNo() != null) user.setRollNo(dto.getRollNo());
        if (dto.getSemester() != null) user.setSemester(dto.getSemester());

        // save first
        Users updatedUser = usersRepository.save(user);

        // auto-enroll only if semester changed
        if (dto.getSemester() != null && !dto.getSemester().equals(oldSemester)) {
            studentEnrollmentService.autoEnrollStudentBySemester(updatedUser);
        }

        return updatedUser;
    }


    @Transactional
    public Users updateTeacher(Long id, UpdateUserDTO dto) {
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id " + id));

        if (user.getRole() != Users.Role.TEACHER) {
            throw new IllegalArgumentException("User with ID " + id + " is not a teacher.");
        }

        if (dto.getUsername() != null) user.setUsername(dto.getUsername());
        if (dto.getEmail() != null) user.setEmail(dto.getEmail());
        if (dto.getPassword() != null) user.setPassword(passwordEncoder.encode(dto.getPassword()));
        if (dto.getBatch() != null) user.setBatch(dto.getBatch());
        if (dto.getTeacherRole() != null) user.setTeacherRole(dto.getTeacherRole());

        // Replace enrollments if courseCodes provided
        if (dto.getCourseCodes() != null) {
            teacherEnrollmentService.replaceCoursesByCode(user, dto.getCourseCodes());
        }

        return usersRepository.save(user);
    }


    public void deleteStudent(Long id) {
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id " + id));

        if (user.getRole() != Users.Role.STUDENT) {
            throw new IllegalArgumentException("User with ID " + id + " is not a student.");
        }
        usersRepository.deleteById(id);
    }
    public void deleteTeacher(Long id) {
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id " + id));

        if (user.getRole() != Users.Role.TEACHER) {
            throw new IllegalArgumentException("User with ID " + id + " is not a teacher.");
        }
        usersRepository.deleteById(id);
    }

    public List<AdminDTO> getAllAdmins() {
        List<Users> admins = usersRepository.findAllByRole(Users.Role.ADMIN);

        return admins.stream()
                .map(a -> new AdminDTO(
                        a.getId(),
                        a.getName(),
                        a.getUsername(),
                        a.getEmail()
                ))
                .collect(Collectors.toList());
    }

    public Users updateAdmin(Long id, UpdateUserDTO dto) {
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id " + id));

        if (user.getRole() != Users.Role.ADMIN) {
            throw new IllegalArgumentException("User with ID " + id + " is not an admin.");
        }

        if (dto.getUsername() != null) user.setUsername(dto.getUsername());
        if (dto.getEmail() != null) user.setEmail(dto.getEmail());
        if (dto.getName() != null) user.setName(dto.getName());

        if (dto.getPassword() != null) {
            user.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        return usersRepository.save(user);
    }

    public void deleteAdmin(Long id) {
        Users user = usersRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id " + id));

        if (user.getRole() != Users.Role.ADMIN) {
            throw new IllegalArgumentException("User with ID " + id + " is not an admin.");
        }

        usersRepository.deleteById(id);
    }

}
