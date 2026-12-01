package com.projetofeito.estoque.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String username;

    // Aceita a senha no cadastro, mas nunca a devolve nas respostas da API
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String senha;

    private String perfil;
}
