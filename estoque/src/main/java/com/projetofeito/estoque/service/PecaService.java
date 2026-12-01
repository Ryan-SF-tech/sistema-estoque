package com.projetofeito.estoque.service;

import com.projetofeito.estoque.dto.PecaDTO;
import com.projetofeito.estoque.model.*;
import com.projetofeito.estoque.repository.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PecaService {

    /** Peças com quantidade abaixo deste valor aparecem no relatório de estoque baixo. */
    public static final int LIMITE_ESTOQUE_BAIXO = 5;

    private final PecaRepository pecaRepository;
    private final CategoriaRepository categoriaRepository;
    private final FornecedorRepository fornecedorRepository;

    public PecaService(
            PecaRepository pecaRepository,
            CategoriaRepository categoriaRepository,
            FornecedorRepository fornecedorRepository
    ) {
        this.pecaRepository = pecaRepository;
        this.categoriaRepository = categoriaRepository;
        this.fornecedorRepository = fornecedorRepository;
    }

    @Transactional
    public Peca criar(PecaDTO dto) {
        Categoria categoria = categoriaRepository.findById(dto.getCategoriaId())
                .orElseThrow(() -> new RuntimeException("Categoria não encontrada"));

        Fornecedor fornecedor = fornecedorRepository.findById(dto.getFornecedorId())
                .orElseThrow(() -> new RuntimeException("Fornecedor não encontrado"));

        Peca peca = new Peca();
        peca.setNome(dto.getNome());
        peca.setMarca(dto.getMarca());
        peca.setPreco(dto.getPreco());
        peca.setQuantidade(dto.getQuantidade());
        peca.setCategoria(categoria);
        peca.setFornecedor(fornecedor);

        return pecaRepository.save(peca);
    }

    @Transactional
    public Peca atualizar(Long id, PecaDTO dto) {
        Peca existente = pecaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Peça não encontrada"));

        Categoria categoria = categoriaRepository.findById(dto.getCategoriaId())
                .orElseThrow(() -> new RuntimeException("Categoria não encontrada"));

        Fornecedor fornecedor = fornecedorRepository.findById(dto.getFornecedorId())
                .orElseThrow(() -> new RuntimeException("Fornecedor não encontrado"));

        existente.setNome(dto.getNome());
        existente.setMarca(dto.getMarca());
        existente.setPreco(dto.getPreco());
        existente.setQuantidade(dto.getQuantidade());
        existente.setCategoria(categoria);
        existente.setFornecedor(fornecedor);

        return pecaRepository.save(existente);
    }

    public List<Peca> listar() {
        return pecaRepository.findAll();
    }

    public List<Peca> listarEstoqueBaixo() {
        return pecaRepository.findByQuantidadeLessThanOrderByQuantidadeAsc(LIMITE_ESTOQUE_BAIXO);
    }

    @Transactional
    public void deletar(Long id) {
        pecaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Peça não encontrada"));
        pecaRepository.deleteById(id);
        pecaRepository.flush(); // força o banco a validar vínculos agora (vira erro 409 amigável)
    }
}