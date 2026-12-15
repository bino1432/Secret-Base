package com.bernardozapelini.secretbase.card;

import com.bernardozapelini.secretbase.auth.CurrentUser;
import com.bernardozapelini.secretbase.card.dto.CardMoveDTO;
import com.bernardozapelini.secretbase.card.dto.CardPostDTO;
import com.bernardozapelini.secretbase.card.dto.CardPutDTO;
import com.bernardozapelini.secretbase.card.dto.CardResponse;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@AllArgsConstructor
@RequestMapping("/Card")
public class CardController {

    private CardService service;

    @GetMapping("/{id}")
    public ResponseEntity<CardResponse> getCard(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        return ResponseEntity.ok(service.get(id, CurrentUser.id(jwt)));
    }

    @PostMapping
    public ResponseEntity<CardResponse> create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CardPostDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(dto, CurrentUser.id(jwt)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CardResponse> updateCard(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id,
                                                   @Valid @RequestBody CardPutDTO dto) {
        return ResponseEntity.ok(service.update(id, dto, CurrentUser.id(jwt)));
    }

    @PutMapping("/{id}/move")
    public ResponseEntity<CardResponse> moveCard(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id,
                                                 @Valid @RequestBody CardMoveDTO dto) {
        return ResponseEntity.ok(service.move(id, dto, CurrentUser.id(jwt)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCard(@AuthenticationPrincipal Jwt jwt, @PathVariable Integer id) {
        service.delete(id, CurrentUser.id(jwt));
        return ResponseEntity.noContent().build();
    }
}
