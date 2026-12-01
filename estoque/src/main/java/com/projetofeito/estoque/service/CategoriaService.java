package com.projetofeito.estoque.service;

import com.projetofeito.estoque.model.Categoria;
import com.projetofeito.estoque.repository.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository repository;

    public CategoriaService(CategoriaRepository repository) {
        this.repository = repository;
    }

    public List<Categoria> listar() {
        return repository.findAll();
    }

    public Categoria buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Categoria não encontrada."));
    }

    @Transactional
    public Categoria salvar(Categoria categoria) {
        validar(categoria);
        categoria.setId(null);
        return repository.save(categoria);
    }

    @Transactional
    public Categoria atualizar(Long id, Categoria dados) {
        validar(dados);
        Categoria existente = buscarPorId(id);
        existente.setNome(dados.getNome());
        return repository.save(existente);
    }

    @Transactional
    public void deletar(Long id) {
        buscarPorId(id);
        repository.deleteById(id);
        repository.flush(); // força o banco a validar vínculos agora (vira erro 409 amigável)
    }

    private void validar(Categoria categoria) {
        if (categoria.getNome() == null || categoria.getNome().trim().isEmpty()) {
            throw new RuntimeException("O nome da categoria é obrigatório.");
        }
        categoria.setNome(categoria.getNome().trim());
    }
}
