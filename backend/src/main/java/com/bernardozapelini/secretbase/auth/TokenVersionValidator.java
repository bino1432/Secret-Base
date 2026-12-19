package com.bernardozapelini.secretbase.auth;

import com.bernardozapelini.secretbase.user.UserRepository;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2ErrorCodes;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Objects;

/**
 * Recusa tokens de usuários apagados e tokens emitidos antes da última troca de senha
 * (a versão no token tem que ser igual à do usuário no banco).
 */
public class TokenVersionValidator implements OAuth2TokenValidator<Jwt> {

    private static final OAuth2Error REVOKED =
            new OAuth2Error(OAuth2ErrorCodes.INVALID_TOKEN, "Sessão encerrada; entre de novo", null);

    private final UserRepository userRepository;

    public TokenVersionValidator(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {
        Integer userId;
        try {
            userId = Integer.valueOf(jwt.getSubject());
        } catch (NumberFormatException e) {
            return OAuth2TokenValidatorResult.failure(REVOKED);
        }
        // Tokens emitidos antes desta verificação existir não têm a claim: valem como versão 0.
        Object claim = jwt.getClaim(AuthService.VERSION_CLAIM);
        int version = claim instanceof Number n ? n.intValue() : 0;
        boolean valid = userRepository.findById(userId)
                .map(user -> Objects.equals(user.getTokenVersion(), version))
                .orElse(false);
        return valid ? OAuth2TokenValidatorResult.success() : OAuth2TokenValidatorResult.failure(REVOKED);
    }
}
