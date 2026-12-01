package com.projetofeito.estoque.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ItemVendaDTO {

    @NotNull(message = "O ID da peça é obrigatório.")
    private Long pecaId;

    @NotNull(message = "A quantidade é obrigatória.")
    @Min(value = 1, message = "A quantidade deve ser no mínimo 1.")
    private Integer quantidade;

    // Ignorado pelo backend: o preço é sempre o da peça cadastrada (evita manipulação pelo cliente)
    private BigDecimal precoUnitario;
}
