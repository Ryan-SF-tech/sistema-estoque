package com.projetofeito.estoque.repository;

import com.projetofeito.estoque.model.Peca;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PecaRepository extends JpaRepository<Peca, Long> {

    List<Peca> findByQuantidadeLessThanOrderByQuantidadeAsc(int quantidade);
}
