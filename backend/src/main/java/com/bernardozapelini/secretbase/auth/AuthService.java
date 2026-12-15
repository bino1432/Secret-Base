package com.bernardozapelini.secretbase.auth;

import com.bernardozapelini.secretbase.auth.dto.AuthResponse;
import com.bernardozapelini.secretbase.auth.dto.LoginDTO;
import com.bernardozapelini.secretbase.auth.dto.RegisterDTO;
import com.bernardozapelini.secretbase.user.User;
import com.bernardozapelini.secretbase.user.UserRepository;
import com.bernardozapelini.secretbase.user.dto.UserResponse;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@AllArgsConstructor
public class AuthService {

    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private JwtEncoder jwtEncoder;

    public AuthResponse register(RegisterDTO dto) {
        String email = normalizeEmail(dto.email());
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        User user = new User();
        user.setName(dto.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(dto.password()));
        return toResponse(userRepository.save(user));
    }

    public AuthResponse login(LoginDTO dto) {
        User user = userRepository.findByEmail(normalizeEmail(dto.email()))
                .filter(u -> passwordEncoder.matches(dto.password(), u.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos"));
        return toResponse(user);
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(createToken(user), UserResponse.from(user));
    }

    private String createToken(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("secret-base")
                .issuedAt(now)
                .expiresAt(now.plus(7, ChronoUnit.DAYS))
                .subject(user.getId().toString())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
