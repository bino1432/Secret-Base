package com.bernardozapelini.secretbase.user;

import com.bernardozapelini.secretbase.auth.CurrentUser;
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

    @GetMapping
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(service.get(CurrentUser.id(jwt)));
    }

    @PutMapping
    public ResponseEntity<UserResponse> update(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UserPutDTO dto) {
        return ResponseEntity.ok(service.update(CurrentUser.id(jwt), dto));
    }
}
