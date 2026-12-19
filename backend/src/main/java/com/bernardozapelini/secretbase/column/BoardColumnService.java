package com.bernardozapelini.secretbase.column;

import com.bernardozapelini.secretbase.board.Board;
import com.bernardozapelini.secretbase.board.BoardService;
import com.bernardozapelini.secretbase.card.CardRepository;
import com.bernardozapelini.secretbase.card.dto.CardResponse;
import com.bernardozapelini.secretbase.column.dto.BoardColumnMoveDTO;
import com.bernardozapelini.secretbase.column.dto.BoardColumnPostDTO;
import com.bernardozapelini.secretbase.column.dto.BoardColumnPutDTO;
import com.bernardozapelini.secretbase.column.dto.BoardColumnResponse;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
@AllArgsConstructor
public class BoardColumnService {

    private BoardColumnRepository repository;
    private CardRepository cardRepository;
    private BoardService boardService;

    /** Coluna de um quadro do usuário, ou 404. */
    public BoardColumn findOwned(Integer id, Integer userId) {
        return repository.findByIdAndBoardUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Coluna não encontrada"));
    }

    @Transactional(readOnly = true)
    public BoardColumnResponse get(Integer id, Integer userId) {
        return toResponse(findOwned(id, userId));
    }

    @Transactional
    public BoardColumnResponse create(BoardColumnPostDTO dto, Integer userId) {
        Board board = boardService.findOwned(dto.boardId(), userId);
        BoardColumn column = new BoardColumn();
        column.setBoard(board);
        column.setTitle(dto.title().trim());
        column.setPosition((int) repository.countByBoardId(board.getId()));
        return toResponse(repository.save(column));
    }

    @Transactional
    public BoardColumnResponse update(Integer id, BoardColumnPutDTO dto, Integer userId) {
        BoardColumn column = findOwned(id, userId);
        column.setTitle(dto.title().trim());
        return toResponse(repository.save(column));
    }

    /** Move a coluna para {@code dto.position()} e renumera as colunas do quadro (0, 1, 2...). */
    @Transactional
    public BoardColumnResponse move(Integer id, BoardColumnMoveDTO dto, Integer userId) {
        BoardColumn column = findOwned(id, userId);
        List<BoardColumn> columns = new ArrayList<>(
                repository.findByBoardIdOrderByPositionAscIdAsc(column.getBoard().getId()));
        columns.removeIf(c -> c.getId().equals(id));
        columns.add(Math.min(dto.position(), columns.size()), column);
        renumber(columns);
        return toResponse(column);
    }

    /** Apaga a coluna junto com os cartões dela. */
    @Transactional
    public void delete(Integer id, Integer userId) {
        BoardColumn column = findOwned(id, userId);
        cardRepository.deleteByBoardColumnId(id);
        repository.delete(column);
        List<BoardColumn> remaining = new ArrayList<>(
                repository.findByBoardIdOrderByPositionAscIdAsc(column.getBoard().getId()));
        remaining.removeIf(c -> c.getId().equals(id));
        renumber(remaining);
    }

    private void renumber(List<BoardColumn> columns) {
        for (int i = 0; i < columns.size(); i++) columns.get(i).setPosition(i);
        repository.saveAll(columns);
    }

    private BoardColumnResponse toResponse(BoardColumn column) {
        return BoardColumnResponse.from(column, cardRepository.findByBoardColumnIdOrderByPositionAscIdAsc(column.getId())
                .stream().map(CardResponse::from).toList());
    }
}
