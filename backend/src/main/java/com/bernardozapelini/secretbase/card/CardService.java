package com.bernardozapelini.secretbase.card;

import com.bernardozapelini.secretbase.card.dto.CardMoveDTO;
import com.bernardozapelini.secretbase.card.dto.CardPostDTO;
import com.bernardozapelini.secretbase.card.dto.CardPutDTO;
import com.bernardozapelini.secretbase.card.dto.CardResponse;
import com.bernardozapelini.secretbase.column.BoardColumn;
import com.bernardozapelini.secretbase.column.BoardColumnService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@AllArgsConstructor
public class CardService {

    private CardRepository repository;
    private BoardColumnService columnService;

    /** Cartão de um quadro do usuário, ou 404. */
    public Card findOwned(Integer id, Integer userId) {
        return repository.findByIdAndBoardColumnBoardUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cartão não encontrado"));
    }

    @Transactional(readOnly = true)
    public CardResponse get(Integer id, Integer userId) {
        return CardResponse.from(findOwned(id, userId));
    }

    @Transactional
    public CardResponse create(CardPostDTO dto, Integer userId) {
        BoardColumn column = columnService.findOwned(dto.columnId(), userId);
        Card card = new Card();
        card.setBoardColumn(column);
        card.setTitle(dto.title().trim());
        card.setDescription(Objects.requireNonNullElse(dto.description(), ""));
        card.setTag(dto.tag() == null ? "" : dto.tag().trim());
        card.setCheckbox(false);
        card.setPosition((int) repository.countByBoardColumnId(column.getId()));
        return CardResponse.from(repository.save(card));
    }

    @Transactional
    public CardResponse update(Integer id, CardPutDTO dto, Integer userId) {
        Card card = findOwned(id, userId);
        card.setTitle(dto.title().trim());
        card.setDescription(Objects.requireNonNullElse(dto.description(), ""));
        card.setTag(dto.tag() == null ? "" : dto.tag().trim());
        if (dto.checkbox() != null) card.setCheckbox(dto.checkbox());
        return CardResponse.from(repository.save(card));
    }

    /**
     * Move o cartão para {@code dto.columnId()} na posição {@code dto.position()} e renumera
     * as colunas de origem e destino para as posições ficarem 0, 1, 2... sem buracos.
     */
    @Transactional
    public CardResponse move(Integer id, CardMoveDTO dto, Integer userId) {
        Card card = findOwned(id, userId);
        BoardColumn from = card.getBoardColumn();
        BoardColumn to = columnService.findOwned(dto.columnId(), userId);
        if (!from.getBoard().getId().equals(to.getBoard().getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A coluna é de outro quadro");
        }

        List<Card> target = new ArrayList<>(repository.findByBoardColumnIdOrderByPositionAscIdAsc(to.getId()));
        target.removeIf(c -> c.getId().equals(card.getId()));
        target.add(Math.min(dto.position(), target.size()), card);
        card.setBoardColumn(to);
        renumber(target);

        if (!from.getId().equals(to.getId())) {
            List<Card> source = new ArrayList<>(repository.findByBoardColumnIdOrderByPositionAscIdAsc(from.getId()));
            source.removeIf(c -> c.getId().equals(card.getId()));
            renumber(source);
        }
        return CardResponse.from(card);
    }

    @Transactional
    public void delete(Integer id, Integer userId) {
        Card card = findOwned(id, userId);
        repository.delete(card);
        // Fecha o buraco: os cartões restantes da coluna voltam a ser 0, 1, 2...
        List<Card> remaining = new ArrayList<>(
                repository.findByBoardColumnIdOrderByPositionAscIdAsc(card.getBoardColumn().getId()));
        remaining.removeIf(c -> c.getId().equals(id));
        renumber(remaining);
    }

    private void renumber(List<Card> cards) {
        for (int i = 0; i < cards.size(); i++) cards.get(i).setPosition(i);
        repository.saveAll(cards);
    }
}
