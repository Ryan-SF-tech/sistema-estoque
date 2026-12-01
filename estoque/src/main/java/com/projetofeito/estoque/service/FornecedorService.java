package com.projetofeito.estoque.service;

import com.projetofeito.estoque.model.Fornecedor;
import com.projetofeito.estoque.repository.FornecedorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FornecedorService {

    private final FornecedorRepository repository;

    public FornecedorService(FornecedorRepository repository) {
        this.repository = repository;
    }

    public List<Fornecedor> listar() {
        return repository.findAll();
    }

    public Fornecedor buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fornecedor não encontrado."));
    }

    @Transactional
    public Fornecedor salvar(Fornecedor fornecedor) {
        validar(fornecedor);
        fornecedor.setId(null);
        return repository.save(fornecedor);
    }

    @Transactional
    public Fornecedor atualizar(Long id, Fornecedor dados) {
        validar(dados);
        Fornecedor existente = buscarPorId(id);
        existente.setNome(dados.getNome());
        existente.setTelefone(dados.getTelefone());
        existente.setEmail(dados.getEmail());
        return repository.save(existente);
    }

    @Transactional
    public void deletar(Long id) {
        buscarPorId(id);
        repository.deleteById(id);
        repository.flush(); // força o banco a validar vínculos agora (vira erro 409 amigável)
    }

    private void validar(Fornecedor fornecedor) {
        if (fornecedor.getNome() == null || fornecedor.getNome().trim().isEmpty()) {
            throw new RuntimeException("O nome do fornecedor é obrigatório.");
        }
        fornecedor.setNome(fornecedor.getNome().trim());
    }
}
