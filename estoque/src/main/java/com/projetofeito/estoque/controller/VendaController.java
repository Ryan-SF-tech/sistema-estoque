package com.projetofeito.estoque.controller;

import com.projetofeito.estoque.dto.FaturamentoDTO;
import com.projetofeito.estoque.dto.PecaMaisVendidaDTO;
import com.projetofeito.estoque.dto.VendaDTO;
import com.projetofeito.estoque.model.Venda;
import com.projetofeito.estoque.service.VendaService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vendas")
public class VendaController {

    private final VendaService service;

    public VendaController(VendaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Venda> listar() {
        return service.listarTodos();
    }

    @PostMapping
    public Venda criarVenda(@Valid @RequestBody VendaDTO dto) {
        return service.realizarVenda(dto);
    }

    @GetMapping("/relatorios/faturamento")
    public FaturamentoDTO obterFaturamento() {
        return service.calcularFaturamento();
    }

    @GetMapping("/relatorios/mais-vendidos")
    public List<PecaMaisVendidaDTO> obterMaisVendidos() {
        return service.rankingMaisVendidos();
    }
}
