package com.project.Assignment_Management.Repository;

import com.project.Assignment_Management.Model.Event;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {}
