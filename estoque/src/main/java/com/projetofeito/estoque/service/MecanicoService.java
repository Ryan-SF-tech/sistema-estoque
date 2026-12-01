package com.projetofeito.estoque.service;

import com.projetofeito.estoque.model.Mecanico;
import com.projetofeito.estoque.repository.MecanicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MecanicoService {

    private final MecanicoRepository repository;

    public MecanicoService(MecanicoRepository repository) {
        this.repository = repository;
    }

    public List<Mecanico> listar() {
        return repository.findAll();
    }

    public Mecanico buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mecânico não encontrado."));
    }

    @Transactional
    public Mecanico salvar(Mecanico mecanico) {
        validar(mecanico);
        mecanico.setId(null);
        return repository.save(mecanico);
    }

    @Transactional
    public Mecanico atualizar(Long id, Mecanico dados) {
        validar(dados);
        Mecanico existente = buscarPorId(id);
        existente.setNome(dados.getNome());
        existente.setEspecialidade(dados.getEspecialidade());
        existente.setTelefone(dados.getTelefone());
        return repository.save(existente);
    }

    @Transactional
    public void deletar(Long id) {
        buscarPorId(id);
        repository.deleteById(id);
        repository.flush(); // força o banco a validar vínculos agora (vira erro 409 amigável)
    }

    private void validar(Mecanico mecanico) {
        if (mecanico.getNome() == null || mecanico.getNome().trim().isEmpty()) {
            throw new RuntimeException("O nome do mecânico é obrigatório.");
        }
        mecanico.setNome(mecanico.getNome().trim());
    }
}
