package com.bernardozapelini.secretbase.column;

import com.bernardozapelini.secretbase.board.Board;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class BoardColumn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String title;
    /** Ordem da coluna dentro do quadro (0, 1, 2...). */
    private Integer position;
    @ManyToOne(optional = false)
    private Board board;
}
