package com.projetofeito.estoque.dto;

import com.projetofeito.estoque.model.Usuario;

public record TokenDTO(String token, Usuario usuario) {
}
