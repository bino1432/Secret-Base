package com.bernardozapelini.secretbase.user.dto;

import com.bernardozapelini.secretbase.user.User;

import java.util.Objects;

/** O que a API devolve sobre um usuário (sem a senha). */
public record UserResponse(Integer id, String name, String email, String role, String bio) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                Objects.requireNonNullElse(user.getRole(), ""),
                Objects.requireNonNullElse(user.getBio(), ""));
    }
}
