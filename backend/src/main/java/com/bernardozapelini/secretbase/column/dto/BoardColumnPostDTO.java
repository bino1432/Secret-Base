package com.bernardozapelini.secretbase.column.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Corpo de POST /BoardColumn: a coluna entra no fim do quadro. */
public record BoardColumnPostDTO(
        @NotNull Integer boardId,
        @NotBlank @Size(max = 80) String title
) {}
