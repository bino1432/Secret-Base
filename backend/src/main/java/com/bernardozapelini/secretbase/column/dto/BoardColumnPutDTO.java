package com.bernardozapelini.secretbase.column.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Corpo de PUT /BoardColumn/{id}: renomear. */
public record BoardColumnPutDTO(@NotBlank @Size(max = 80) String title) {}
