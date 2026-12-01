package com.projetofeito.estoque.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
public class OrdemServicoDTO {

    @NotNull(message = "O cliente é obrigatório.")
    private Long clienteId;

    @NotNull(message = "O veículo é obrigatório.")
    private Long veiculoId;

    @NotNull(message = "O mecânico responsável é obrigatório.")
    private Long mecanicoId;

    @NotBlank(message = "O defeito relatado é obrigatório.")
    private String defeitoRelatado;

    @NotBlank(message = "O laudo técnico é obrigatório.")
    private String laudoTecnico;

    @NotNull(message = "O valor da mão de obra é obrigatório.")
    @PositiveOrZero(message = "O valor da mão de obra não pode ser negativo.")
    private BigDecimal valorMaoDeObra;


    @Valid
    private List<ItemDTO> itensPecas = new ArrayList<>();

    @Data
    public static class ItemDTO {
        @NotNull(message = "O ID da peça é obrigatório.")
        private Long pecaId;

        @NotNull(message = "A quantidade da peça é obrigatória.")
        @Min(value = 1, message = "A quantidade deve ser no mínimo 1.")
        private Integer quantidade;
    }
}