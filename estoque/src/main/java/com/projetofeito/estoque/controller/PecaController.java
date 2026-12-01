package com.projetofeito.estoque.controller;

import com.projetofeito.estoque.dto.PecaDTO;
import com.projetofeito.estoque.model.Peca;
import com.projetofeito.estoque.service.PecaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pecas")
public class PecaController {

    private final PecaService service;

    public PecaController(PecaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Peca> listar() {
        return service.listar();
    }

    @PostMapping
    public Peca criar(@Valid @RequestBody PecaDTO dto) {
        return service.criar(dto);
    }

    @PutMapping("/{id}")
    public Peca atualizar(@PathVariable Long id, @Valid @RequestBody PecaDTO dto) {
        return service.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/relatorios/estoque-baixo")
    public List<Peca> obterEstoqueBaixo() {
        return service.listarEstoqueBaixo();
    }
}
