package com.projetofeito.estoque.controller;

import com.projetofeito.estoque.model.Mecanico;
import com.projetofeito.estoque.service.MecanicoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/mecanicos")
public class MecanicoController {

    private final MecanicoService service;

    public MecanicoController(MecanicoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Mecanico> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Mecanico buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    public Mecanico criar(@RequestBody Mecanico mecanico) {
        return service.salvar(mecanico);
    }

    @PutMapping("/{id}")
    public Mecanico atualizar(@PathVariable Long id, @RequestBody Mecanico mecanico) {
        return service.atualizar(id, mecanico);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
