package com.bernardozapelini.secretbase.card.dto;

import com.bernardozapelini.secretbase.card.Card;

import java.util.Objects;

public record CardResponse(
        Integer id,
        String title,
        String description,
        String tag,
        Boolean checkbox,
        Integer position,
        Integer columnId
) {
    public static CardResponse from(Card card) {
        return new CardResponse(
                card.getId(),
                card.getTitle(),
                Objects.requireNonNullElse(card.getDescription(), ""),
                Objects.requireNonNullElse(card.getTag(), ""),
                Boolean.TRUE.equals(card.getCheckbox()),
                card.getPosition(),
                card.getBoardColumn().getId());
    }
}
