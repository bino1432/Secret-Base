package com.bernardozapelini.secretbase.board.dto;

import com.bernardozapelini.secretbase.board.Board;
import com.bernardozapelini.secretbase.column.dto.BoardColumnResponse;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

/** Quadro completo: colunas em ordem, cada uma com seus cartões em ordem. */
public record BoardResponse(
        Integer id,
        String title,
        String description,
        String color,
        LocalDateTime createdAt,
        List<BoardColumnResponse> columns
) {
    public static final String DEFAULT_COLOR = "#301D9E";

    public static BoardResponse from(Board board, List<BoardColumnResponse> columns) {
        return new BoardResponse(
                board.getId(),
                board.getTitle(),
                Objects.requireNonNullElse(board.getDescription(), ""),
                Objects.requireNonNullElse(board.getColor(), DEFAULT_COLOR),
                board.getCreatedAt(),
                columns);
    }
}
