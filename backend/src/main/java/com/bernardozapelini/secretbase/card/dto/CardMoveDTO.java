package com.bernardozapelini.secretbase.card.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Corpo de PUT /Card/{id}/move: coluna de destino e posição (0 = topo). */
public record CardMoveDTO(
        @NotNull Integer columnId,
        @NotNull @Min(0) Integer position
) {}
