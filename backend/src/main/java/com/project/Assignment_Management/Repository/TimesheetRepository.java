package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.Model.Timesheet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimesheetRepository extends JpaRepository<Timesheet, Long> {
    List<Timesheet> findAllByOrderByCreatedAtDesc();
}
