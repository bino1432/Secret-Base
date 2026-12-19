package com.bernardozapelini.secretbase.user;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String name;
    @Column(unique = true)
    private String email;
    /** Hash BCrypt — nunca a senha em texto. */
    private String password;
    private String role;
    @Column(length = 1000)
    private String bio;
    /** Sobe a cada troca de senha; tokens com versão antiga deixam de valer. */
    @Column(nullable = false)
    private Integer tokenVersion = 0;
}
