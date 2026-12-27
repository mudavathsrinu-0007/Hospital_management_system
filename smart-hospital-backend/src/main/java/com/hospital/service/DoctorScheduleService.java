package com.hospital.service;

import com.hospital.dto.request.DoctorScheduleRequest;
import com.hospital.dto.response.AppointmentSlotResponse;
import com.hospital.dto.response.DoctorScheduleResponse;
import com.hospital.entity.AppointmentSlot;
import com.hospital.entity.Doctor;
import com.hospital.entity.DoctorSchedule;
import com.hospital.enums.SlotStatus;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.AppointmentSlotRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.DoctorScheduleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DoctorScheduleService {

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final AppointmentSlotRepository slotRepository;

    public DoctorScheduleService(
            DoctorRepository doctorRepository,
            DoctorScheduleRepository scheduleRepository,
            AppointmentSlotRepository slotRepository) {

        this.doctorRepository = doctorRepository;
        this.scheduleRepository = scheduleRepository;
        this.slotRepository = slotRepository;
    }

    // Create weekly working schedule (doctor resolved from authenticated user)
    @Transactional
    public DoctorScheduleResponse createSchedule(
            Long doctorUserId,
            DoctorScheduleRequest request) {

        if (!request.endTime().isAfter(request.startTime())) {
            throw new BusinessRuleException("End time must be after start time");
        }

        Doctor doctor = findActiveDoctorByUserId(doctorUserId);

        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setDoctor(doctor);
        schedule.setDayOfWeek(request.dayOfWeek());
        schedule.setStartTime(request.startTime());
        schedule.setEndTime(request.endTime());
        schedule.setSlotDurationMinutes(request.slotDurationMinutes());

        return mapToResponse(scheduleRepository.save(schedule));
    }

    // Generate dated appointment slots from active weekly schedules
    @Transactional
    public List<AppointmentSlotResponse> generateSlots(
            Long doctorUserId,
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new BusinessRuleException("Start date and end date are required");
        }

        if (startDate.isBefore(LocalDate.now())) {
            throw new BusinessRuleException("Cannot generate slots in the past");
        }

        if (endDate.isBefore(startDate)) {
            throw new BusinessRuleException("End date cannot be before start date");
        }

        Doctor doctor = findActiveDoctorByUserId(doctorUserId);
        List<DoctorSchedule> activeSchedules = scheduleRepository.findByDoctor_IdAndIsActiveTrue(doctor.getId());

        if (activeSchedules.isEmpty()) {
            throw new BusinessRuleException("No active schedules found for doctor");
        }

        List<AppointmentSlot> slotsToCreate = new ArrayList<>();

        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            for (DoctorSchedule schedule : activeSchedules) {
                if (schedule.getDayOfWeek() != date.getDayOfWeek()) {
                    continue;
                }
                addSlotsForDate(doctor, schedule, date, slotsToCreate);
            }
        }

        if (slotsToCreate.isEmpty()) {
            return List.of();
        }

        return slotRepository.saveAll(slotsToCreate)
                .stream()
                .map(this::mapSlotToResponse)
                .toList();
    }

    // Get active schedules for a doctor
    @Transactional(readOnly = true)
    public List<DoctorScheduleResponse> getDoctorSchedules(Long doctorId) {
        return scheduleRepository.findByDoctor_IdAndIsActiveTrue(doctorId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Deactivate schedule
    @Transactional
    public void deactivateSchedule(Long scheduleId, Long doctorUserId) {
        DoctorSchedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule not found"));

        if (!schedule.getDoctor().getUser().getId().equals(doctorUserId)) {
            throw new BusinessRuleException("You cannot modify another doctor's schedule");
        }

        schedule.setActive(false);
    }

    private Doctor findActiveDoctorByUserId(Long doctorUserId) {
        return doctorRepository.findByUser_Id(doctorUserId)
                .filter(Doctor::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Active doctor profile not found"));
    }

    private void addSlotsForDate(
            Doctor doctor,
            DoctorSchedule schedule,
            LocalDate date,
            List<AppointmentSlot> slotsToCreate) {

        LocalTime startTime = schedule.getStartTime();
        LocalTime endTime = schedule.getEndTime();
        Integer durationMinutes = schedule.getSlotDurationMinutes();

        if (startTime == null || endTime == null || !endTime.isAfter(startTime)
                || durationMinutes == null || durationMinutes <= 0) {
            throw new BusinessRuleException("Invalid working hours or slot duration in schedule");
        }

        LocalTime cursor = startTime;
        while (!cursor.plusMinutes(durationMinutes).isAfter(endTime)) {
            LocalTime slotEnd = cursor.plusMinutes(durationMinutes);
            if (!slotRepository.existsByDoctor_IdAndSlotDateAndStartTime(doctor.getId(), date, cursor)) {
                AppointmentSlot slot = new AppointmentSlot();
                slot.setDoctor(doctor);
                slot.setSlotDate(date);
                slot.setStartTime(cursor);
                slot.setEndTime(slotEnd);
                slot.setStatus(SlotStatus.AVAILABLE);
                slotsToCreate.add(slot);
            }
            cursor = slotEnd;
        }
    }

    private DoctorScheduleResponse mapToResponse(DoctorSchedule schedule) {
        return new DoctorScheduleResponse(
                schedule.getId(),
                schedule.getDoctor().getId(),
                schedule.getDayOfWeek(),
                schedule.getStartTime(),
                schedule.getEndTime(),
                schedule.getSlotDurationMinutes()
        );
    }

    private AppointmentSlotResponse mapSlotToResponse(AppointmentSlot slot) {
        return new AppointmentSlotResponse(
                slot.getId(),
                slot.getDoctor().getId(),
                slot.getSlotDate(),
                slot.getStartTime(),
                slot.getEndTime(),
                slot.getStatus()
        );
    }
}
