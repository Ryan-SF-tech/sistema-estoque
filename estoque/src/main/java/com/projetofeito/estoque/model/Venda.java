package com.projetofeito.estoque.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
public class Venda {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime dataVenda = LocalDateTime.now();

    @ManyToOne
    @JoinColumn(name = "cliente_id")
    private Cliente cliente;

    @OneToMany(mappedBy = "venda", cascade = CascadeType.ALL)
    private List<ItemVenda> itens = new ArrayList<>();

    private String formaPagamento;
    private Integer parcelas;

    /** Valor total da venda, calculado a partir dos itens (não é coluna no banco). */
    public BigDecimal getValorTotal() {
        if (itens == null) return BigDecimal.ZERO;
        return itens.stream()
                .filter(i -> i.getPrecoUnitario() != null && i.getQuantidade() != null)
                .map(i -> i.getPrecoUnitario().multiply(BigDecimal.valueOf(i.getQuantidade())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
