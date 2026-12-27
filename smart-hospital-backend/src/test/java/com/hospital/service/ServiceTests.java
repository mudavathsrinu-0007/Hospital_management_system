package com.hospital.service;

import com.hospital.dto.request.AppointmentBookingRequest;
import com.hospital.dto.request.DoctorAccountCreateRequest;
import com.hospital.dto.request.DoctorScheduleRequest;
import com.hospital.dto.request.LeaveRequestCreateRequest;
import com.hospital.dto.request.LeaveReviewRequest;
import com.hospital.dto.request.PaymentCreateRequest;
import com.hospital.dto.request.PrescriptionCreateRequest;
import com.hospital.dto.request.PrescriptionItemRequest;
import com.hospital.dto.request.RegisterRequest;
import com.hospital.dto.response.AppointmentResponse;
import com.hospital.dto.response.AppointmentSlotResponse;
import com.hospital.dto.response.AuthResponse;
import com.hospital.dto.response.DoctorResponse;
import com.hospital.dto.response.PaymentResponse;
import com.hospital.entity.Appointment;
import com.hospital.entity.AppointmentSlot;
import com.hospital.entity.Department;
import com.hospital.entity.Doctor;
import com.hospital.entity.DoctorSchedule;
import com.hospital.entity.LeaveRequest;
import com.hospital.entity.Patient;
import com.hospital.entity.Payment;
import com.hospital.entity.Prescription;
import com.hospital.entity.User;
import com.hospital.enums.AppointmentStatus;
import com.hospital.enums.LeaveStatus;
import com.hospital.enums.PaymentStatus;
import com.hospital.enums.Role;
import com.hospital.enums.SlotStatus;
import com.hospital.exception.BusinessRuleException;
import com.hospital.exception.DuplicateResourceException;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.AppointmentSlotRepository;
import com.hospital.repository.DepartmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.DoctorScheduleRepository;
import com.hospital.repository.LeaveRequestRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.PaymentRepository;
import com.hospital.repository.PrescriptionItemRepository;
import com.hospital.repository.PrescriptionRepository;
import com.hospital.repository.UserRepository;
import com.hospital.security.CustomUserDetailsService;
import com.hospital.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ServiceTests {

    @Mock private UserRepository userRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private DoctorRepository doctorRepository;
    @Mock private DepartmentRepository departmentRepository;
    @Mock private DoctorScheduleRepository scheduleRepository;
    @Mock private AppointmentSlotRepository slotRepository;
    @Mock private AppointmentRepository appointmentRepository;
    @Mock private LeaveRequestRepository leaveRepository;
    @Mock private PrescriptionRepository prescriptionRepository;
    @Mock private PrescriptionItemRepository prescriptionItemRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtService jwtService;
    @Mock private CustomUserDetailsService userDetailsService;

    @InjectMocks private AuthService authService;
    @InjectMocks private DoctorScheduleService doctorScheduleService;
    @InjectMocks private AppointmentService appointmentService;
    @InjectMocks private LeaveRequestService leaveRequestService;
    @InjectMocks private PrescriptionService prescriptionService;
    @InjectMocks private PaymentService paymentService;
    @InjectMocks private AdminService adminService;

    @Test
    void register_assignsPatientRole_savesUserAndPatient() {
        RegisterRequest req = new RegisterRequest();
        req.setName("Srinu Patient");
        req.setEmail("Srinu@Example.com ");
        req.setPassword("Password123!");

        when(userRepository.existsByEmail("srinu@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123!")).thenReturn("encoded-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });
        when(patientRepository.save(any(Patient.class))).thenAnswer(inv -> inv.getArgument(0));
        UserDetails ud = org.springframework.security.core.userdetails.User
                .withUsername("srinu@example.com").password("encoded-pw").roles("PATIENT").build();
        when(userDetailsService.loadUserByUsername("srinu@example.com")).thenReturn(ud);
        when(jwtService.generateToken(ud)).thenReturn("jwt-token");

        AuthResponse response = authService.register(req);

        assertEquals("jwt-token", response.getToken());
        assertEquals(Role.PATIENT, response.getUser().getRole());
        assertEquals("srinu@example.com", response.getUser().getEmail());
        verify(patientRepository, times(1)).save(any(Patient.class));
    }

    @Test
    void register_rejectsDuplicateEmail() {
        RegisterRequest req = new RegisterRequest();
        req.setName("Test");
        req.setEmail("dup@example.com");
        req.setPassword("Password123!");

        when(userRepository.existsByEmail("dup@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any());
        verify(patientRepository, never()).save(any());
    }

    @Test
    void generateSlots_createsNonDuplicateSlotsForMatchingDay() {
        LocalDate futureMonday = LocalDate.now().plusWeeks(1).with(DayOfWeek.MONDAY);
        Doctor doctor = activeDoctor(20L, 2L, new BigDecimal("500.00"));

        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setId(1L);
        schedule.setDoctor(doctor);
        schedule.setDayOfWeek(DayOfWeek.MONDAY);
        schedule.setStartTime(LocalTime.of(9, 0));
        schedule.setEndTime(LocalTime.of(10, 0));
        schedule.setSlotDurationMinutes(30);

        when(doctorRepository.findByUser_Id(2L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findByDoctor_IdAndIsActiveTrue(20L)).thenReturn(List.of(schedule));
        when(slotRepository.existsByDoctor_IdAndSlotDateAndStartTime(20L, futureMonday, LocalTime.of(9, 0)))
                .thenReturn(false);
        when(slotRepository.existsByDoctor_IdAndSlotDateAndStartTime(20L, futureMonday, LocalTime.of(9, 30)))
                .thenReturn(true);
        when(slotRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));

        List<AppointmentSlotResponse> created =
                doctorScheduleService.generateSlots(2L, futureMonday, futureMonday);

        assertEquals(1, created.size());
        assertEquals(LocalTime.of(9, 0), created.get(0).startTime());
        assertEquals(SlotStatus.AVAILABLE, created.get(0).status());
    }

    @Test
    void createSchedule_rejectsEndTimeBeforeStartTime() {
        DoctorScheduleRequest req = new DoctorScheduleRequest(
                99L, DayOfWeek.TUESDAY, LocalTime.of(14, 0), LocalTime.of(13, 0), 30);

        assertThrows(BusinessRuleException.class,
                () -> doctorScheduleService.createSchedule(2L, req));
    }

    @Test
    void bookAppointment_rejectsWhenDoctorOnApprovedLeave() {
        LocalDate date = LocalDate.now().plusDays(3);
        Patient patient = patient(10L, 1L);
        Doctor doctor = activeDoctor(20L, 2L, new BigDecimal("500.00"));
        AppointmentSlot slot = slot(100L, doctor, date, SlotStatus.AVAILABLE);

        LeaveRequest leave = new LeaveRequest();
        leave.setStartDate(date.minusDays(1));
        leave.setEndDate(date.plusDays(1));
        leave.setStatus(LeaveStatus.APPROVED);

        when(patientRepository.findByUser_Id(1L)).thenReturn(Optional.of(patient));
        when(slotRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(slot));
        when(leaveRepository.findByDoctor_IdAndStatus(20L, LeaveStatus.APPROVED)).thenReturn(List.of(leave));

        assertThrows(BusinessRuleException.class,
                () -> appointmentService.bookAppointment(1L, new AppointmentBookingRequest(100L, "Checkup")));
    }

    @Test
    void rescheduleAppointment_locksAndSwapsSlots() {
        LocalDate date = LocalDate.now().plusDays(2);
        Patient patient = patient(10L, 1L);
        Doctor doctor = activeDoctor(20L, 2L, new BigDecimal("500.00"));
        AppointmentSlot oldSlot = slot(100L, doctor, date, SlotStatus.BOOKED);
        AppointmentSlot newSlot = slot(105L, doctor, date.plusDays(1), SlotStatus.AVAILABLE);

        Appointment appt = new Appointment();
        appt.setId(50L);
        appt.setPatient(patient);
        appt.setDoctor(doctor);
        appt.setAppointmentSlot(oldSlot);
        appt.setAppointmentDate(date);
        appt.setStatus(AppointmentStatus.BOOKED);

        when(appointmentRepository.findById(50L)).thenReturn(Optional.of(appt));
        when(slotRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(oldSlot));
        when(slotRepository.findByIdForUpdate(105L)).thenReturn(Optional.of(newSlot));
        when(leaveRepository.findByDoctor_IdAndStatus(20L, LeaveStatus.APPROVED)).thenReturn(List.of());
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(inv -> inv.getArgument(0));

        AppointmentResponse res = appointmentService.rescheduleAppointment(50L, 1L, 105L);

        assertEquals(105L, res.slotId());
        assertEquals(SlotStatus.AVAILABLE, oldSlot.getStatus());
        assertEquals(SlotStatus.BOOKED, newSlot.getStatus());
    }

    @Test
    void rescheduleAppointment_doesNotReleaseOldSlotWhenNewSlotUnavailable() {
        LocalDate date = LocalDate.now().plusDays(2);
        Patient patient = patient(10L, 1L);
        Doctor doctor = activeDoctor(20L, 2L, new BigDecimal("500.00"));
        AppointmentSlot oldSlot = slot(100L, doctor, date, SlotStatus.BOOKED);
        AppointmentSlot newSlot = slot(105L, doctor, date.plusDays(1), SlotStatus.BOOKED);

        Appointment appt = new Appointment();
        appt.setId(50L);
        appt.setPatient(patient);
        appt.setDoctor(doctor);
        appt.setAppointmentSlot(oldSlot);
        appt.setAppointmentDate(date);
        appt.setStatus(AppointmentStatus.BOOKED);

        when(appointmentRepository.findById(50L)).thenReturn(Optional.of(appt));
        when(slotRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(oldSlot));
        when(slotRepository.findByIdForUpdate(105L)).thenReturn(Optional.of(newSlot));

        assertThrows(BusinessRuleException.class,
                () -> appointmentService.rescheduleAppointment(50L, 1L, 105L));
        assertEquals(SlotStatus.BOOKED, oldSlot.getStatus());
    }

    @Test
    void cancelAppointment_rejectsPastAppointment() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        Patient patient = patient(10L, 1L);
        Doctor doctor = activeDoctor(20L, 2L, new BigDecimal("500.00"));
        AppointmentSlot oldSlot = slot(100L, doctor, yesterday, SlotStatus.BOOKED);

        Appointment appt = new Appointment();
        appt.setId(50L);
        appt.setPatient(patient);
        appt.setDoctor(doctor);
        appt.setAppointmentSlot(oldSlot);
        appt.setAppointmentDate(yesterday);
        appt.setStatus(AppointmentStatus.BOOKED);

        when(appointmentRepository.findById(50L)).thenReturn(Optional.of(appt));

        assertThrows(BusinessRuleException.class,
                () -> appointmentService.cancelAppointment(50L, 1L));
    }

    @Test
    void completeAppointment_rejectsUnauthorizedDoctor() {
        Doctor ownerDoctor = activeDoctor(20L, 2L, new BigDecimal("500.00"));
        Doctor otherDoctor = activeDoctor(21L, 3L, new BigDecimal("600.00"));
        Appointment appt = new Appointment();
        appt.setId(50L);
        appt.setDoctor(ownerDoctor);
        appt.setStatus(AppointmentStatus.BOOKED);

        when(doctorRepository.findByUser_Id(3L)).thenReturn(Optional.of(otherDoctor));
        when(appointmentRepository.findById(50L)).thenReturn(Optional.of(appt));

        assertThrows(BusinessRuleException.class,
                () -> appointmentService.completeAppointment(50L, 3L));
    }

    @Test
    void reviewLeaveRequest_rejectsPendingStatus() {
        assertThrows(BusinessRuleException.class,
                () -> leaveRequestService.reviewLeaveRequest(1L, 99L,
                        new LeaveReviewRequest(LeaveStatus.PENDING, null)));
    }

    @Test
    void createPrescription_requiresCompletedAppointment() {
        Doctor doctor = activeDoctor(20L, 2L, new BigDecimal("500.00"));
        Appointment appt = new Appointment();
        appt.setId(50L);
        appt.setDoctor(doctor);
        appt.setStatus(AppointmentStatus.BOOKED);

        when(doctorRepository.findByUser_Id(2L)).thenReturn(Optional.of(doctor));
        when(appointmentRepository.findById(50L)).thenReturn(Optional.of(appt));

        PrescriptionCreateRequest req = new PrescriptionCreateRequest(
                50L, "Flu", null,
                List.of(new PrescriptionItemRequest("Paracetamol", "500mg", "BID", "5 days", null)));

        assertThrows(BusinessRuleException.class,
                () -> prescriptionService.createPrescription(2L, req));
    }

    @Test
    void createPayment_usesBackendConsultationFeeAndPendingStatus() {
        Patient patient = patient(10L, 1L);
        Doctor doctor = activeDoctor(20L, 2L, new BigDecimal("750.00"));
        Appointment appt = new Appointment();
        appt.setId(50L);
        appt.setPatient(patient);
        appt.setDoctor(doctor);
        appt.setStatus(AppointmentStatus.BOOKED);

        when(patientRepository.findByUser_Id(1L)).thenReturn(Optional.of(patient));
        when(appointmentRepository.findById(50L)).thenReturn(Optional.of(appt));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> {
            Payment p = inv.getArgument(0);
            p.setId(300L);
            return p;
        });

        PaymentResponse res = paymentService.createPayment(1L, new PaymentCreateRequest(50L, "UPI"));

        assertEquals(new BigDecimal("750.00"), res.amount());
        assertEquals(PaymentStatus.PENDING, res.status());
    }

    @Test
    void createDoctorAccount_requiresSuperAdminAndCreatesUserAndDoctor() {
        User admin = new User();
        admin.setId(99L);
        admin.setRole(Role.SUPER_ADMIN);
        admin.setActive(true);

        Department dept = new Department();
        dept.setId(5L);
        dept.setName("Cardiology");
        dept.setActive(true);

        when(userRepository.findById(99L)).thenReturn(Optional.of(admin));
        when(userRepository.existsByEmail("doc@hospital.com")).thenReturn(false);
        when(doctorRepository.existsByLicenseNumber("LIC-123")).thenReturn(false);
        when(departmentRepository.findById(5L)).thenReturn(Optional.of(dept));
        when(passwordEncoder.encode("Secret123!")).thenReturn("bcrypt-hash");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(200L);
            return u;
        });
        when(doctorRepository.save(any(Doctor.class))).thenAnswer(inv -> {
            Doctor d = inv.getArgument(0);
            d.setId(30L);
            return d;
        });

        DoctorAccountCreateRequest req = new DoctorAccountCreateRequest(
                "Dr. Rao", "DOC@hospital.com", "Secret123!", "9999999999",
                5L, "LIC-123", "MD", 8, new BigDecimal("800.00"));

        DoctorResponse res = adminService.createDoctorAccount(99L, req);

        assertEquals(30L, res.id());
        assertEquals(200L, res.userId());
        assertEquals("Cardiology", res.departmentName());
        verify(passwordEncoder).encode("Secret123!");
    }

    private Patient patient(Long patientId, Long userId) {
        User u = new User();
        u.setId(userId);
        u.setFullName("Patient Name");
        u.setRole(Role.PATIENT);
        u.setActive(true);
        Patient p = new Patient(u);
        p.setId(patientId);
        return p;
    }

    private Doctor activeDoctor(Long doctorId, Long userId, BigDecimal fee) {
        User u = new User();
        u.setId(userId);
        u.setFullName("Dr. Name");
        u.setRole(Role.DOCTOR);
        u.setActive(true);
        Doctor d = new Doctor();
        d.setId(doctorId);
        d.setUser(u);
        d.setConsultationFee(fee);
        d.setActive(true);
        return d;
    }

    private AppointmentSlot slot(Long id, Doctor doctor, LocalDate date, SlotStatus status) {
        AppointmentSlot s = new AppointmentSlot();
        s.setId(id);
        s.setDoctor(doctor);
        s.setSlotDate(date);
        s.setStartTime(LocalTime.of(10, 0));
        s.setEndTime(LocalTime.of(10, 30));
        s.setStatus(status);
        return s;
    }
}
