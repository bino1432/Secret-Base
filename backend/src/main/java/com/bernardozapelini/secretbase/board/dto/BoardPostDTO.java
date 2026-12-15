package com.bernardozapelini.secretbase.board.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Corpo de POST e PUT /Board. {@code columns} só é usado na criação:
 * são os títulos das colunas que o quadro já nasce tendo.
 */
public record BoardPostDTO(
        @NotBlank @Size(max = 120) String title,
        @Size(max = 1000) String description,
        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$") String color,
        List<@NotBlank @Size(max = 80) String> columns
) {}
