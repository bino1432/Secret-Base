package com.bernardozapelini.secretbase.user;

import com.bernardozapelini.secretbase.auth.AuthService;
import com.bernardozapelini.secretbase.auth.CurrentUser;
import com.bernardozapelini.secretbase.auth.dto.AuthResponse;
import com.bernardozapelini.secretbase.auth.dto.ChangePasswordDTO;
import com.bernardozapelini.secretbase.common.RateLimiter;
import com.bernardozapelini.secretbase.user.dto.DeleteAccountDTO;
import com.bernardozapelini.secretbase.user.dto.UserPutDTO;
import com.bernardozapelini.secretbase.user.dto.UserResponse;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

/** Dados do usuário logado. */
@RestController
@AllArgsConstructor
@RequestMapping("/User/me")
public class UserController {

    private UserService service;
    private AuthService authService;
    private RateLimiter rateLimiter;

    @GetMapping
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(service.get(CurrentUser.id(jwt)));
    }

    @PutMapping
    public ResponseEntity<UserResponse> update(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UserPutDTO dto) {
        return ResponseEntity.ok(service.update(CurrentUser.id(jwt), dto));
    }

    /** Troca a senha. Os outros tokens deixam de valer; a resposta traz um token novo. */
    @PutMapping("/password")
    public ResponseEntity<AuthResponse> changePassword(@AuthenticationPrincipal Jwt jwt,
                                                       @Valid @RequestBody ChangePasswordDTO dto) {
        Integer userId = CurrentUser.id(jwt);
        rateLimiter.check("password:" + userId);
        return ResponseEntity.ok(authService.changePassword(userId, dto));
    }

    @DeleteMapping
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DeleteAccountDTO dto) {
        Integer userId = CurrentUser.id(jwt);
        rateLimiter.check("delete:" + userId);
        service.delete(userId, dto.password());
        return ResponseEntity.noContent().build();
    }
}
