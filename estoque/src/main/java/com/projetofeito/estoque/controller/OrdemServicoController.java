package com.projetofeito.estoque.controller;

import com.projetofeito.estoque.dto.OrdemServicoDTO;
import com.projetofeito.estoque.model.OrdemServico;
import com.projetofeito.estoque.service.OrdemServicoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ordens-servico")
public class OrdemServicoController {

    private final OrdemServicoService service;

    public OrdemServicoController(OrdemServicoService service) {
        this.service = service;
    }

    @GetMapping
    public List<OrdemServico> listar() {
        return service.listarTodas();
    }

    @GetMapping("/{id}")
    public OrdemServico buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    public OrdemServico criar(@Valid @RequestBody OrdemServicoDTO dto) {
        return service.criarOrdemServico(dto);
    }

    @PutMapping("/{id}/status")
    public OrdemServico atualizarStatus(@PathVariable Long id, @RequestParam OrdemServico.StatusOS novoStatus) {
        return service.atualizarStatus(id, novoStatus);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
