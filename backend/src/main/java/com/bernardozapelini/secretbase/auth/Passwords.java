package com.bernardozapelini.secretbase.auth;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;

/** Regras de senha que a validação dos DTOs não cobre. */
public final class Passwords {

    /** O BCrypt só usa os primeiros 72 bytes e o Spring recusa senhas maiores com erro 500. */
    public static final int MAX_BYTES = 72;

    private Passwords() {}

    /** Acentos e emojis ocupam mais de um byte: 72 caracteres podem passar de 72 bytes. */
    public static void requireValid(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha longa demais");
        }
    }
}
