package com.bernardozapelini.secretbase.card.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Corpo de POST /Card: o cartão entra no fim da coluna. */
public record CardPostDTO(
        @NotNull Integer columnId,
        @NotBlank @Size(max = 200) String title,
        @Size(max = 2000) String description,
        @Size(max = 40) String tag
) {}
