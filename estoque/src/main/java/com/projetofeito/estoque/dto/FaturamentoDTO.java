package com.projetofeito.estoque.dto;

import java.math.BigDecimal;

public record FaturamentoDTO(
        long totalVendas,
        BigDecimal faturamentoTotal,
        long totalItensVendidos,
        BigDecimal ticketMedio
) {
}
