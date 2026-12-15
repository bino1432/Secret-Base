package com.bernardozapelini.secretbase.board;

import com.bernardozapelini.secretbase.user.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Board {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String title;
    @Column(length = 1000)
    private String description;
    /** Cor do projeto em hexadecimal, ex.: #301D9E. */
    private String color;
    private LocalDateTime createdAt;
    @ManyToOne(optional = false)
    private User user;
}
