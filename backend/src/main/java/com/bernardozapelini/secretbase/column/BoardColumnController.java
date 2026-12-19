package com.bernardozapelini.secretbase.column;

import com.bernardozapelini.secretbase.auth.CurrentUser;
import com.bernardozapelini.secretbase.column.dto.BoardColumnMoveDTO;
import com.bernardozapelini.secretbase.column.dto.BoardColumnPostDTO;
import com.bernardozapelini.secretbase.column.dto.BoardColumnPutDTO;
import com.bernardozapelini.secretbase.column.dto.BoardColumnResponse;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@AllArgsConstructor
@RequestMapping("/BoardColumn")
public class BoardColumnController {

    private BoardColumnService service;

    @GetMapping("/{id}")
    public ResponseEntity<BoardColumnResponse> getBoardColumn(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        return ResponseEntity.ok(service.get(id, CurrentUser.id(jwt)));
    }

    @PostMapping
    public ResponseEntity<BoardColumnResponse> create(@AuthenticationPrincipal Jwt jwt,
                                                      @Valid @RequestBody BoardColumnPostDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto, CurrentUser.id(jwt)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BoardColumnResponse> updateBoardColumn(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id,
                                                                 @Valid @RequestBody BoardColumnPutDTO dto) {
        return ResponseEntity.ok(service.update(id, dto, CurrentUser.id(jwt)));
    }

    @PutMapping("/{id}/move")
    public ResponseEntity<BoardColumnResponse> moveBoardColumn(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id,
                                                               @Valid @RequestBody BoardColumnMoveDTO dto) {
        return ResponseEntity.ok(service.move(id, dto, CurrentUser.id(jwt)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBoardColumn(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        service.delete(id, CurrentUser.id(jwt));
        return ResponseEntity.noContent().build();
    }
}
