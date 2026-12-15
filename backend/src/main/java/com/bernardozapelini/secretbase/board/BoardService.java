package com.bernardozapelini.secretbase.board;

import com.bernardozapelini.secretbase.board.dto.BoardPostDTO;
import com.bernardozapelini.secretbase.board.dto.BoardResponse;
import com.bernardozapelini.secretbase.card.CardRepository;
import com.bernardozapelini.secretbase.card.dto.CardResponse;
import com.bernardozapelini.secretbase.column.BoardColumn;
import com.bernardozapelini.secretbase.column.BoardColumnRepository;
import com.bernardozapelini.secretbase.column.dto.BoardColumnResponse;
import com.bernardozapelini.secretbase.user.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class BoardService {

    private BoardRepository repository;
    private BoardColumnRepository columnRepository;
    private CardRepository cardRepository;
    private UserService userService;

    /** Quadro do usuário, ou 404 se não existir ou for de outra pessoa. */
    public Board findOwned(Integer id, Integer userId) {
        return repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quadro não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<BoardResponse> getAll(Integer userId) {
        return toResponses(repository.findByUserIdOrderByCreatedAtAscIdAsc(userId));
    }

    @Transactional(readOnly = true)
    public BoardResponse get(Integer id, Integer userId) {
        return toResponses(List.of(findOwned(id, userId))).getFirst();
    }

    @Transactional
    public BoardResponse create(BoardPostDTO dto, Integer userId) {
        Board board = new Board();
        board.setUser(userService.find(userId));
        board.setCreatedAt(LocalDateTime.now());
        apply(board, dto);
        board = repository.save(board);

        List<String> titles = dto.columns() == null ? List.of() : dto.columns();
        for (int i = 0; i < titles.size(); i++) {
            BoardColumn column = new BoardColumn();
            column.setBoard(board);
            column.setTitle(titles.get(i).trim());
            column.setPosition(i);
            columnRepository.save(column);
        }
        return get(board.getId(), userId);
    }

    @Transactional
    public BoardResponse update(Integer id, BoardPostDTO dto, Integer userId) {
        Board board = findOwned(id, userId);
        apply(board, dto);
        repository.save(board);
        return get(id, userId);
    }

    @Transactional
    public void delete(Integer id, Integer userId) {
        Board board = findOwned(id, userId);
        cardRepository.deleteByBoardColumnBoardId(id);
        columnRepository.deleteByBoardId(id);
        repository.delete(board);
    }

    private static void apply(Board board, BoardPostDTO dto) {
        board.setTitle(dto.title().trim());
        board.setDescription(dto.description() == null ? "" : dto.description().trim());
        board.setColor(dto.color() == null ? BoardResponse.DEFAULT_COLOR : dto.color().toUpperCase());
    }

    /** Monta os quadros com colunas e cartões usando só 3 consultas, seja qual for a quantidade. */
    private List<BoardResponse> toResponses(List<Board> boards) {
        if (boards.isEmpty()) return List.of();
        List<Integer> boardIds = boards.stream().map(Board::getId).toList();

        Map<Integer, List<CardResponse>> cardsByColumn = cardRepository
                .findByBoardColumnBoardIdInOrderByPositionAscIdAsc(boardIds).stream()
                .collect(Collectors.groupingBy(card -> card.getBoardColumn().getId(),
                        Collectors.mapping(CardResponse::from, Collectors.toList())));

        Map<Integer, List<BoardColumnResponse>> columnsByBoard = new HashMap<>();
        for (BoardColumn column : columnRepository.findByBoardIdInOrderByPositionAscIdAsc(boardIds)) {
            List<CardResponse> cards = cardsByColumn.getOrDefault(column.getId(), List.of());
            columnsByBoard.computeIfAbsent(column.getBoard().getId(), k -> new ArrayList<>())
                    .add(BoardColumnResponse.from(column, cards));
        }

        return boards.stream()
                .map(board -> BoardResponse.from(board, columnsByBoard.getOrDefault(board.getId(), List.of())))
                .toList();
    }
}
