package com.projetofeito.estoque.repository;

import com.projetofeito.estoque.model.Venda;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VendaRepository extends JpaRepository<Venda, Long> {
}
