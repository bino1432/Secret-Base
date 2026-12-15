package com.bernardozapelini.secretbase.card.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Corpo de PUT /Card/{id}: editar o conteúdo (para trocar de coluna use /move). */
public record CardPutDTO(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 2000) String description,
        @Size(max = 40) String tag,
        Boolean checkbox
) {}
