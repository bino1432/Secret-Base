package com.bernardozapelini.secretbase.card;

import com.bernardozapelini.secretbase.column.BoardColumn;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String title;
    @Column(length = 2000)
    private String description;
    /** Etiqueta curta mostrada no cartão, ex.: "Design". */
    private String tag;
    private Boolean checkbox;
    /** Ordem do cartão dentro da coluna (0, 1, 2...). */
    private Integer position;
    @ManyToOne(optional = false)
    private BoardColumn boardColumn;
}
