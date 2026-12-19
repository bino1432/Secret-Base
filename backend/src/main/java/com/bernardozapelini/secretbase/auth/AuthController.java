package com.bernardozapelini.secretbase.auth;

import com.bernardozapelini.secretbase.auth.dto.AuthResponse;
import com.bernardozapelini.secretbase.auth.dto.LoginDTO;
import com.bernardozapelini.secretbase.auth.dto.RegisterDTO;
import com.bernardozapelini.secretbase.common.RateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@AllArgsConstructor
@RequestMapping("/auth")
public class AuthController {

    private AuthService service;
    private RateLimiter rateLimiter;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(HttpServletRequest request, @Valid @RequestBody RegisterDTO dto) {
        rateLimiter.check("register:" + request.getRemoteAddr());
        return ResponseEntity.status(HttpStatus.CREATED).body(service.register(dto));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(HttpServletRequest request, @Valid @RequestBody LoginDTO dto) {
        rateLimiter.check("login:" + request.getRemoteAddr());
        return ResponseEntity.ok(service.login(dto));
    }
}
