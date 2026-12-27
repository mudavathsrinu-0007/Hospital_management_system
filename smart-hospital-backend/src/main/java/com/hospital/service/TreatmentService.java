package com.hospital.service;

import com.hospital.dto.request.TreatmentRequest;
import com.hospital.dto.response.TreatmentResponse;
import com.hospital.entity.Treatment;
import com.hospital.exception.DuplicateResourceException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.TreatmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TreatmentService {

    private final TreatmentRepository treatmentRepository;

    public TreatmentService(TreatmentRepository treatmentRepository) {
        this.treatmentRepository = treatmentRepository;
    }

    // Create treatment
    @Transactional
    public TreatmentResponse createTreatment(TreatmentRequest request) {
        String name = request.name().trim();

        if (treatmentRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Treatment already exists");
        }

        Treatment treatment = new Treatment();
        treatment.setName(name);
        treatment.setDescription(request.description());
        treatment.setCost(request.cost());

        return mapToResponse(treatmentRepository.save(treatment));
    }

    // Get all active treatments
    @Transactional(readOnly = true)
    public List<TreatmentResponse> getAllTreatments() {
        return treatmentRepository.findByIsActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get treatment by ID
    @Transactional(readOnly = true)
    public TreatmentResponse getTreatmentById(Long id) {
        Treatment treatment = findTreatment(id);
        return mapToResponse(treatment);
    }

    // Update treatment
    @Transactional
    public TreatmentResponse updateTreatment(Long id, TreatmentRequest request) {
        Treatment treatment = findTreatment(id);
        String name = request.name().trim();

        if (treatmentRepository.existsByNameIgnoreCase(name)
                && !treatment.getName().equalsIgnoreCase(name)) {
            throw new DuplicateResourceException("Treatment already exists");
        }

        treatment.setName(name);
        treatment.setDescription(request.description());
        treatment.setCost(request.cost());

        return mapToResponse(treatmentRepository.save(treatment));
    }

    // Deactivate treatment
    @Transactional
    public void deactivateTreatment(Long id) {
        Treatment treatment = findTreatment(id);
        treatment.setActive(false);
        treatmentRepository.save(treatment);
    }

    // Reusable treatment lookup
    private Treatment findTreatment(Long id) {
        return treatmentRepository.findById(id)
                .filter(Treatment::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Treatment not found"));
    }

    // Convert entity to response DTO
    private TreatmentResponse mapToResponse(Treatment treatment) {
        return new TreatmentResponse(
                treatment.getId(),
                treatment.getName(),
                treatment.getDescription(),
                treatment.getCost()
        );
    }
}
