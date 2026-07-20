package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.DTO.TeacherSubmissionDTO;
import com.project.Assignment_Management.Model.Assignment;
import com.project.Assignment_Management.Model.Submission;
import com.project.Assignment_Management.Model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Optional<Submission> findTopByAssignmentAndStudentOrderBySubmissionDateDesc(
            Assignment assignment,
            Users student
    );

    @Query("""
    SELECT new com.project.Assignment_Management.DTO.TeacherSubmissionDTO(
        s.id,
        u.name,
        u.rollNo,
        s.submissionFile,
        s.submissionDate,
        s.grade,
        s.feedback
    )
    FROM Submission s
    JOIN s.student u
    WHERE s.assignment.id = :assignmentId
""")
    List<TeacherSubmissionDTO> findSubmissionsByAssignmentId(Long assignmentId);

    @Query("""
        SELECT CASE WHEN COUNT(s) > 0 THEN true ELSE false END
        FROM Submission s
        WHERE s.id = :submissionId
          AND s.assignment.teacher.id = :teacherId
    """)
    boolean isSubmissionOwnedByTeacher(@Param("submissionId") Long submissionId,
                                       @Param("teacherId") Long teacherId);

    @Query("""
        SELECT s
        FROM Submission s
        JOIN FETCH s.assignment a
        JOIN FETCH a.course c
        JOIN FETCH s.student st
        LEFT JOIN FETCH a.teacher t
        WHERE c.semester = :semester
        ORDER BY c.code, a.id, s.submissionDate DESC
    """)
    List<Submission> findAllForSemesterWithJoins(Integer semester);
}


