package com.bernardozapelini.secretbase.column.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Corpo de PUT /BoardColumn/{id}/move: nova posição da coluna no quadro (0 = primeira). */
public record BoardColumnMoveDTO(@NotNull @Min(0) Integer position) {}
