package com.project.Assignment_Management.Service;

import com.project.Assignment_Management.Model.Course;
import com.project.Assignment_Management.Model.StudyMaterials;
import com.project.Assignment_Management.Model.Users;
import com.project.Assignment_Management.Repository.CourseRepository;
import com.project.Assignment_Management.Repository.StudentEnrollmentRepository;
import com.project.Assignment_Management.Repository.StudyMaterialsRepository;
import com.project.Assignment_Management.Repository.TeacherEnrollmentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudyMaterialsService {

    private final StudyMaterialsRepository studyMaterialsRepository;
    private final CourseRepository courseRepository;
    private final TeacherEnrollmentRepository teacherEnrollmentRepository;
    private final SupabaseStorageService supabaseStorageService;
    private final StudentEnrollmentRepository studentEnrollmentRepository;

    public StudyMaterials createStudyMaterial(
            String title,
            String description,
            String courseCode,
            Users teacher,
            MultipartFile file
    ) {
        String code = courseCode == null ? null : courseCode.trim().toUpperCase();

        Course course = courseRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Course not found with code: " + code));

        Long courseId = course.getId();

        boolean isTeacherEnrolled =
                teacherEnrollmentRepository.existsByTeacherIdAndCourseId(teacher.getId(), courseId);

        if (!isTeacherEnrolled) {
            throw new RuntimeException("You are not authorized to upload study materials for this course");
        }

        StudyMaterials material = StudyMaterials.builder()
                .title(title)
                .description(description)
                .teacher(teacher)
                .course(course)
                .build();

        material = studyMaterialsRepository.save(material);

        if (file != null && !file.isEmpty()) {
            String fileUrl = supabaseStorageService.uploadTeacherStudyMaterialFile(file, courseId, material.getId());
            material.setTeacherFileUrl(fileUrl);
            material = studyMaterialsRepository.save(material);
        }

        return material;
    }

    public List<StudyMaterials> getStudyMaterialsByTeacherAndCourse(Long teacherId, String courseCode) {
        String code = courseCode == null ? null : courseCode.trim().toUpperCase();

        Course course = courseRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Course not found with code: " + code));

        boolean teaches = teacherEnrollmentRepository.existsByTeacherIdAndCourseId(teacherId, course.getId());
        if (!teaches) {
            throw new RuntimeException("You are not assigned to this course");
        }

        return studyMaterialsRepository.findByTeacherIdAndCourse_CodeOrderByCreatedAtDesc(teacherId, code);
    }

    @Transactional
    public StudyMaterials updateStudyMaterial(
            Long materialId,
            String courseCode,
            String title,
            String description,
            MultipartFile file,
            Users teacher
    ) {
        String code = courseCode == null ? null : courseCode.trim().toUpperCase();

        StudyMaterials material = studyMaterialsRepository.findById(materialId)
                .orElseThrow(() -> new RuntimeException("Study material not found"));

        if (material.getTeacher() == null || !material.getTeacher().getId().equals(teacher.getId())) {
            throw new RuntimeException("You are not allowed to edit this study material");
        }

        if (material.getCourse() == null || material.getCourse().getCode() == null ||
                !material.getCourse().getCode().trim().toUpperCase().equals(code)) {
            throw new RuntimeException("Study material does not belong to this course");
        }

        if (title != null) material.setTitle(title);
        if (description != null) material.setDescription(description);

        if (file != null && !file.isEmpty()) {
            String fileUrl = supabaseStorageService.uploadTeacherStudyMaterialFile(
                    file,
                    material.getCourse().getId(),
                    material.getId()
            );
            material.setTeacherFileUrl(fileUrl);
        }

        return studyMaterialsRepository.save(material);
    }

    @Transactional
    public void deleteStudyMaterial(
            Long materialId,
            String courseCode,
            Users teacher
    ) {
        String code = courseCode == null ? null : courseCode.trim().toUpperCase();

        StudyMaterials material = studyMaterialsRepository.findById(materialId)
                .orElseThrow(() -> new RuntimeException("Study material not found"));

        if (material.getTeacher() == null || !material.getTeacher().getId().equals(teacher.getId())) {
            throw new RuntimeException("You are not allowed to delete this study material");
        }

        if (material.getCourse() == null || material.getCourse().getCode() == null ||
                !material.getCourse().getCode().trim().toUpperCase().equals(code)) {
            throw new RuntimeException("Study material does not belong to this course");
        }

        studyMaterialsRepository.delete(material);
    }

    public List<StudyMaterials> getStudyMaterialsForStudent(String courseCode, Users student) {
        String code = courseCode == null ? null : courseCode.trim().toUpperCase();

        Course course = courseRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Course not found with code: " + code));

        boolean isStudentEnrolled =
                studentEnrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId());

        if (!isStudentEnrolled) {
            throw new RuntimeException("You are not enrolled in this course");
        }

        return studyMaterialsRepository.findByCourse_CodeOrderByCreatedAtDesc(code);
    }
}
