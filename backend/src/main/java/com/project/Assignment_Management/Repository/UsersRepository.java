package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.Model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsersRepository extends JpaRepository<Users, Long> {
    Optional<Users> findById(Long id);

    Optional<Users> findByUsername(String username);

    boolean existsByUsername(String username);

    List<Users> findAllByRole(Users.Role role);

    boolean existsByEmail(String email);
    @Query("SELECT COUNT(u) FROM Users u WHERE u.role = com.project.Assignment_Management.Model.Users.Role.STUDENT")
    int countTotalStudents();

    @Query("SELECT COUNT(u) FROM Users u WHERE u.role = com.project.Assignment_Management.Model.Users.Role.TEACHER")
    int countTotalTeachers();

    @Query("SELECT COUNT(u) FROM Users u WHERE u.role = com.project.Assignment_Management.Model.Users.Role.ADMIN")
    int countTotalAdmins();

    @Query("SELECT u.batch, COUNT(u) FROM Users u WHERE u.role = com.project.Assignment_Management.Model.Users.Role.STUDENT AND u.batch IS NOT NULL GROUP BY u.batch ORDER BY u.batch DESC")
    List<Object[]> countStudentsByBatchRaw();
    @Query("SELECT u FROM Users u WHERE u.role = 'TEACHER'")
    List<Users> findAllTeachers();

    @Query("""
    SELECT DISTINCT s.student FROM StudentEnrollment s
    JOIN TeacherEnrollment t ON s.course.id = t.course.id
    WHERE t.teacher.id = :teacherId
      AND (:year IS NULL OR s.student.semester = :year)
      AND (
        :search IS NULL OR 
        LOWER(s.student.name) LIKE LOWER(CONCAT('%', :search, '%')) OR 
        LOWER(s.student.rollNo) LIKE LOWER(CONCAT('%', :search, '%'))
      )
""")
    List<Users> findStudentsByTeacherIdAndFilters(
            @Param("teacherId") Long teacherId,
            @Param("year") String year,
            @Param("search") String search);



}