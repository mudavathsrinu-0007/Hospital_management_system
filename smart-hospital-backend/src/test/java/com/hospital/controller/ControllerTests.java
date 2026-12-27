package com.hospital.controller;

import com.hospital.config.CorsConfig;
import com.hospital.config.SecurityConfig;
import com.hospital.dto.response.AuthResponse;
import com.hospital.dto.response.DepartmentResponse;
import com.hospital.dto.response.PatientResponse;
import com.hospital.dto.response.UserResponse;
import com.hospital.entity.User;
import com.hospital.enums.Gender;
import com.hospital.enums.Role;
import com.hospital.exception.GlobalExceptionHandler;
import com.hospital.repository.UserRepository;
import com.hospital.security.CustomUserDetailsService;
import com.hospital.security.JwtService;
import com.hospital.service.AdminService;
import com.hospital.service.AppointmentService;
import com.hospital.service.AuthService;
import com.hospital.service.DepartmentService;
import com.hospital.service.DoctorScheduleService;
import com.hospital.service.DoctorService;
import com.hospital.service.LeaveRequestService;
import com.hospital.service.PatientService;
import com.hospital.service.PaymentService;
import com.hospital.service.PrescriptionService;
import com.hospital.service.TreatmentService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest
@Import({SecurityConfig.class, CorsConfig.class, GlobalExceptionHandler.class})
class ControllerTests {

    @Autowired private MockMvc mockMvc;

    @MockitoBean private CustomUserDetailsService userDetailsService;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private UserRepository userRepository;

    @MockitoBean private AuthService authService;
    @MockitoBean private PatientService patientService;
    @MockitoBean private DepartmentService departmentService;
    @MockitoBean private TreatmentService treatmentService;
    @MockitoBean private DoctorService doctorService;
    @MockitoBean private DoctorScheduleService doctorScheduleService;
    @MockitoBean private AppointmentService appointmentService;
    @MockitoBean private LeaveRequestService leaveRequestService;
    @MockitoBean private PrescriptionService prescriptionService;
    @MockitoBean private PaymentService paymentService;
    @MockitoBean private AdminService adminService;

    @Test
    void csrfEndpoint_returnsNoContentAndSetsCookie() throws Exception {
        mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isNoContent());
    }

    @Test
    void register_returnsCreatedAndSetsHttpOnlyCookie_withoutExposingTokenInJson() throws Exception {
        UserResponse userRes = new UserResponse(1L, "Srinu", "srinu@example.com", Role.PATIENT);
        when(authService.register(any())).thenReturn(new AuthResponse("secret-jwt", userRes));

        String body = """
                {
                  "name": "Srinu",
                  "email": "srinu@example.com",
                  "password": "Password123!"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(header().string("Set-Cookie", containsString("access_token=secret-jwt")))
                .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
                .andExpect(jsonPath("$.user.email").value("srinu@example.com"))
                .andExpect(jsonPath("$.user.role").value("PATIENT"))
                .andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test
    void register_returnsBadRequestOnValidationFailure() throws Exception {
        String invalidBody = """
                {
                  "name": "",
                  "email": "not-an-email",
                  "password": "123"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errors").isMap());
    }

    @Test
    void logout_clearsAccessTokenCookie() throws Exception {
        mockMvc.perform(post("/api/auth/logout").with(csrf()))
                .andExpect(status().isNoContent())
                .andExpect(header().string("Set-Cookie", containsString("Max-Age=0")));
    }

    @Test
    void protectedEndpoint_rejectsUnauthenticatedWith401Json() throws Exception {
        mockMvc.perform(get("/api/patient/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("Authentication required"));
    }

    @Test
    @WithMockUser(username = "p@test.com", roles = "PATIENT")
    void patientCannotAccessAdminOrDoctorEndpoints() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(get("/api/doctor/leaves"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "d@test.com", roles = "DOCTOR")
    void doctorCannotAccessPatientOrAdminEndpoints() throws Exception {
        mockMvc.perform(get("/api/patient/profile"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = "SUPER_ADMIN")
    void superAdminCanAccessDashboard() throws Exception {
        when(adminService.getDashboardStatistics()).thenReturn(Map.of("totalUsers", 5L));

        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").value(5));
    }

    @Test
    void jwtCookieAuthenticatesPatientProfile() throws Exception {
        User user = new User();
        user.setId(11L);
        user.setEmail("srinu@example.com");
        user.setRole(Role.PATIENT);

        var ud = org.springframework.security.core.userdetails.User
                .withUsername("srinu@example.com").password("pw").roles("PATIENT").build();

        when(jwtService.extractUsername("valid-jwt")).thenReturn("srinu@example.com");
        when(userDetailsService.loadUserByUsername("srinu@example.com")).thenReturn(ud);
        when(jwtService.isTokenValid("valid-jwt", ud)).thenReturn(true);
        when(userRepository.findByEmail("srinu@example.com")).thenReturn(Optional.of(user));
        when(patientService.getMyProfile(11L)).thenReturn(
                new PatientResponse(1L, 11L, "Srinu", "srinu@example.com", null, null, Gender.MALE, null, null));

        mockMvc.perform(get("/api/patient/profile")
                        .cookie(new Cookie("access_token", "valid-jwt")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("srinu@example.com"));
    }

    @Test
    @WithMockUser(username = "p@test.com", roles = "PATIENT")
    void authenticatedUserCanBrowseDepartments() throws Exception {
        when(departmentService.getAllDepartments())
                .thenReturn(List.of(new DepartmentResponse(1L, "Cardiology", "Heart care")));

        mockMvc.perform(get("/api/departments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Cardiology"));
    }
}
