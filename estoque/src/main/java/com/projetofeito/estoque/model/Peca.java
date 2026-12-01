package com.projetofeito.estoque.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class Peca {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String marca;
    private double preco;
    private int quantidade;

    @Column(updatable = false)
    private LocalDateTime dataCadastro = LocalDateTime.now();

    @ManyToOne
    private Categoria categoria;

    @ManyToOne
    private Fornecedor fornecedor;
}
