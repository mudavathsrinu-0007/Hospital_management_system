package com.hospital.controller;

import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.UserRepository;
import org.springframework.security.core.Authentication;

final class AuthUserHelper {

    private AuthUserHelper() {
    }

    static Long getUserId(Authentication authentication, UserRepository userRepository) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"))
                .getId();
    }
}
