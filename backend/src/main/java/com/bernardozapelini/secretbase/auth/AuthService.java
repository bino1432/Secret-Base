package com.bernardozapelini.secretbase.auth;

import com.bernardozapelini.secretbase.auth.dto.AuthResponse;
import com.bernardozapelini.secretbase.auth.dto.ChangePasswordDTO;
import com.bernardozapelini.secretbase.auth.dto.LoginDTO;
import com.bernardozapelini.secretbase.auth.dto.RegisterDTO;
import com.bernardozapelini.secretbase.user.User;
import com.bernardozapelini.secretbase.user.UserRepository;
import com.bernardozapelini.secretbase.user.UserService;
import com.bernardozapelini.secretbase.user.dto.UserResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Optional;

@Service
public class AuthService {

    public static final String ISSUER = "secret-base";
    /** Claim com a versão dos tokens do usuário (ver {@link TokenVersionValidator}). */
    public static final String VERSION_CLAIM = "ver";

    private final UserRepository userRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final long expirationHours;
    /** Hash usado quando o e-mail não existe, para o login levar o mesmo tempo nos dois casos. */
    private final String dummyHash;

    public AuthService(UserRepository userRepository, UserService userService, PasswordEncoder passwordEncoder,
                       JwtEncoder jwtEncoder, @Value("${app.jwt.expiration-hours:168}") long expirationHours) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.expirationHours = expirationHours;
        this.dummyHash = passwordEncoder.encode("senha-inexistente-para-tempo-constante");
    }

    @Transactional
    public AuthResponse register(RegisterDTO dto) {
        Passwords.requireValid(dto.password());
        String email = normalizeEmail(dto.email());
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        User user = new User();
        user.setName(dto.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(dto.password()));
        user.setTokenVersion(0);
        // saveAndFlush: se outro cadastro com o mesmo e-mail ganhar a corrida, a restrição única
        // falha aqui e o ApiExceptionHandler responde 409.
        return toResponse(userRepository.saveAndFlush(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginDTO dto) {
        Optional<User> user = userRepository.findByEmail(normalizeEmail(dto.email()));
        String hash = user.map(User::getPassword).orElse(dummyHash);
        boolean matches = passwordEncoder.matches(dto.password(), hash);
        if (user.isEmpty() || !matches) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos");
        }
        return toResponse(user.get());
    }

    /** Troca a senha e invalida todos os tokens antigos; devolve um token novo para esta sessão. */
    @Transactional
    public AuthResponse changePassword(Integer userId, ChangePasswordDTO dto) {
        User user = userService.find(userId);
        if (!passwordEncoder.matches(dto.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Senha atual incorreta");
        }
        Passwords.requireValid(dto.newPassword());
        user.setPassword(passwordEncoder.encode(dto.newPassword()));
        user.setTokenVersion(user.getTokenVersion() + 1);
        return toResponse(userRepository.save(user));
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private AuthResponse toResponse(User user) {
        return new AuthResponse(createToken(user), UserResponse.from(user));
    }

    private String createToken(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(ISSUER)
                .issuedAt(now)
                .expiresAt(now.plus(expirationHours, ChronoUnit.HOURS))
                .subject(user.getId().toString())
                .claim(VERSION_CLAIM, user.getTokenVersion())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
