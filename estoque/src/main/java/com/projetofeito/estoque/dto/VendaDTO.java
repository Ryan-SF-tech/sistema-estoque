package com.projetofeito.estoque.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class VendaDTO {

    @NotNull(message = "O cliente é obrigatório.")
    private Long clienteId;

    @NotEmpty(message = "A venda deve conter pelo menos um item.")
    @Valid
    private List<ItemVendaDTO> itens;

    @NotBlank(message = "A forma de pagamento é obrigatória.")
    private String formaPagamento;

    private Integer parcelas;
}
