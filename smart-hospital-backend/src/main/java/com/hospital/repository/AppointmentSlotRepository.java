package com.hospital.repository;

import com.hospital.entity.AppointmentSlot;
import com.hospital.enums.SlotStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface AppointmentSlotRepository extends JpaRepository<AppointmentSlot, Long> {

    List<AppointmentSlot> findByDoctor_IdAndSlotDateAndStatus(
            Long doctorId,
            LocalDate slotDate,
            SlotStatus status
    );

    boolean existsByDoctor_IdAndSlotDateAndStartTime(
            Long doctorId,
            LocalDate slotDate,
            LocalTime startTime
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM AppointmentSlot s WHERE s.id = :slotId")
    Optional<AppointmentSlot> findByIdForUpdate(@Param("slotId") Long slotId);
}
