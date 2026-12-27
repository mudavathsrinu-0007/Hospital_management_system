package com.hospital.service;

import com.hospital.dto.request.DepartmentRequest;
import com.hospital.dto.response.DepartmentResponse;
import com.hospital.entity.Department;
import com.hospital.exception.DuplicateResourceException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    // Create department
    @Transactional
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        String name = request.name().trim();

        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Department already exists");
        }

        Department department = new Department();
        department.setName(name);
        department.setDescription(request.description());

        return mapToResponse(departmentRepository.save(department));
    }

    // Get all departments
    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll()
                .stream()
                .filter(Department::isActive)
                .map(this::mapToResponse)
                .toList();
    }

    // Get department by ID
    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {
        Department department = findDepartment(id);
        return mapToResponse(department);
    }

    // Update department
    @Transactional
    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request) {
        Department department = findDepartment(id);
        String name = request.name().trim();

        departmentRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new DuplicateResourceException("Department already exists");
                });

        department.setName(name);
        department.setDescription(request.description());

        return mapToResponse(departmentRepository.save(department));
    }

    // Deactivate department instead of deleting it
    @Transactional
    public void deactivateDepartment(Long id) {
        Department department = findDepartment(id);
        department.setActive(false);
        departmentRepository.save(department);
    }

    // Reusable department lookup
    private Department findDepartment(Long id) {
        return departmentRepository.findById(id)
                .filter(Department::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
    }

    // Convert entity to response DTO
    private DepartmentResponse mapToResponse(Department department) {
        return new DepartmentResponse(
                department.getId(),
                department.getName(),
                department.getDescription()
        );
    }
}
