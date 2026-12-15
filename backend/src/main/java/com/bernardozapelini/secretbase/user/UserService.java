package com.bernardozapelini.secretbase.user;

import com.bernardozapelini.secretbase.auth.AuthService;
import com.bernardozapelini.secretbase.user.dto.UserPutDTO;
import com.bernardozapelini.secretbase.user.dto.UserResponse;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@AllArgsConstructor
public class UserService {

    private UserRepository repository;

    public User find(Integer id) {
        // Token válido de um usuário que foi apagado: trata como não autenticado.
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    public UserResponse get(Integer id) {
        return UserResponse.from(find(id));
    }

    public UserResponse update(Integer id, UserPutDTO dto) {
        User user = find(id);
        String email = AuthService.normalizeEmail(dto.email());
        if (!email.equals(user.getEmail()) && repository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        user.setName(dto.name().trim());
        user.setEmail(email);
        user.setRole(dto.role());
        user.setBio(dto.bio());
        return UserResponse.from(repository.save(user));
    }
}
