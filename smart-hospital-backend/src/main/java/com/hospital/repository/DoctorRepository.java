package com.hospital.repository;

import com.hospital.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByUser_Id(Long userId);

    List<Doctor> findByDepartment_IdAndIsActiveTrue(Long departmentId);

    List<Doctor> findByIsActiveTrue();

    boolean existsByLicenseNumber(String licenseNumber);
}
