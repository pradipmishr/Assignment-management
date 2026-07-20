package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.Model.StudyMaterials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudyMaterialsRepository extends JpaRepository<StudyMaterials, Long> {

    List<StudyMaterials> findByCourseId(Long courseId);

    List<StudyMaterials> findByTeacherIdAndCourse_CodeOrderByCreatedAtDesc(
            Long teacherId,
            String courseCode
    );
    List<StudyMaterials> findByCourse_CodeOrderByCreatedAtDesc(String courseCode);

}
