package com.bernardozapelini.secretbase.user;

import com.bernardozapelini.secretbase.auth.AuthService;
import com.bernardozapelini.secretbase.board.BoardRepository;
import com.bernardozapelini.secretbase.card.CardRepository;
import com.bernardozapelini.secretbase.column.BoardColumnRepository;
import com.bernardozapelini.secretbase.user.dto.UserPutDTO;
import com.bernardozapelini.secretbase.user.dto.UserResponse;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@AllArgsConstructor
public class UserService {

    private UserRepository repository;
    private BoardRepository boardRepository;
    private BoardColumnRepository columnRepository;
    private CardRepository cardRepository;
    private PasswordEncoder passwordEncoder;

    public User find(Integer id) {
        // Token válido de um usuário que foi apagado: trata como não autenticado.
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    @Transactional(readOnly = true)
    public UserResponse get(Integer id) {
        return UserResponse.from(find(id));
    }

    @Transactional
    public UserResponse update(Integer id, UserPutDTO dto) {
        User user = find(id);
        String email = AuthService.normalizeEmail(dto.email());
        if (!email.equals(user.getEmail()) && repository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        user.setName(dto.name().trim());
        user.setEmail(email);
        user.setRole(dto.role() == null ? "" : dto.role().trim());
        user.setBio(dto.bio() == null ? "" : dto.bio().trim());
        // saveAndFlush: a restrição única do e-mail é conferida aqui (corrida → 409).
        return UserResponse.from(repository.saveAndFlush(user));
    }

    /** Apaga a conta e tudo o que é dela (quadros, colunas e cartões). Exige a senha. */
    @Transactional
    public void delete(Integer id, String password) {
        User user = find(id);
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Senha incorreta");
        }
        cardRepository.deleteByBoardColumnBoardUserId(id);
        columnRepository.deleteByBoardUserId(id);
        boardRepository.deleteByUserId(id);
        repository.delete(user);
    }
}
