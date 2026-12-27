package com.hospital.repository;

import com.hospital.entity.Treatment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TreatmentRepository extends JpaRepository<Treatment, Long> {

    List<Treatment> findByIsActiveTrue();

    boolean existsByNameIgnoreCase(String name);
}
