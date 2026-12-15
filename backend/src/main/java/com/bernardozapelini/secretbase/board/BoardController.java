package com.bernardozapelini.secretbase.board;

import com.bernardozapelini.secretbase.auth.CurrentUser;
import com.bernardozapelini.secretbase.board.dto.BoardPostDTO;
import com.bernardozapelini.secretbase.board.dto.BoardResponse;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Quadros (projetos) do usuário logado. */
@RestController
@AllArgsConstructor
@RequestMapping("/Board")
public class BoardController {

    private BoardService service;

    @GetMapping
    public ResponseEntity<List<BoardResponse>> getBoards(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(service.getAll(CurrentUser.id(jwt)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BoardResponse> getBoard(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        return ResponseEntity.ok(service.get(id, CurrentUser.id(jwt)));
    }

    @PostMapping
    public ResponseEntity<BoardResponse> create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody BoardPostDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto, CurrentUser.id(jwt)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BoardResponse> updateBoard(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id,
                                                     @Valid @RequestBody BoardPostDTO dto) {
        return ResponseEntity.ok(service.update(id, dto, CurrentUser.id(jwt)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBoard(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        service.delete(id, CurrentUser.id(jwt));
        return ResponseEntity.noContent().build();
    }
}
