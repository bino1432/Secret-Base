package com.bernardozapelini.secretbase.auth;

import org.springframework.security.oauth2.jwt.Jwt;

/** O token guarda o id do usuário no "subject". */
public final class CurrentUser {

    private CurrentUser() {}

    public static Integer id(Jwt jwt) {
        return Integer.valueOf(jwt.getSubject());
    }
}
