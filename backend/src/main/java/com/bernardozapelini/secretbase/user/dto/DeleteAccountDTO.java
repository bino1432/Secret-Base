package com.bernardozapelini.secretbase.user.dto;

import jakarta.validation.constraints.NotBlank;

/** Corpo de DELETE /User/me: a senha confirma que é mesmo o dono da conta. */
public record DeleteAccountDTO(@NotBlank String password) {}
