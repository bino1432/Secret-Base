package com.bernardozapelini.secretbase.column.dto;

import com.bernardozapelini.secretbase.card.dto.CardResponse;
import com.bernardozapelini.secretbase.column.BoardColumn;

import java.util.List;

public record BoardColumnResponse(Integer id, String title, Integer position, List<CardResponse> cards) {

    public static BoardColumnResponse from(BoardColumn column, List<CardResponse> cards) {
        return new BoardColumnResponse(column.getId(), column.getTitle(), column.getPosition(), cards);
    }
}
