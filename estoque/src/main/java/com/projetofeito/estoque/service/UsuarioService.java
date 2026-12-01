package com.projetofeito.estoque.service;

import com.projetofeito.estoque.model.Usuario;
import com.projetofeito.estoque.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public Usuario salvar(Usuario usuario) {
        if (usuario.getUsername() == null || usuario.getUsername().trim().isEmpty()) {
            throw new RuntimeException("O nome de usuário é obrigatório.");
        }
        if (usuario.getSenha() == null || usuario.getSenha().length() < 6) {
            throw new RuntimeException("A senha deve ter pelo menos 6 caracteres.");
        }

        String username = usuario.getUsername().trim();
        if (repository.findByUsername(username) != null) {
            throw new RuntimeException("Já existe um operador com o usuário '" + username + "'.");
        }

        String perfil = usuario.getPerfil() == null ? "USER" : usuario.getPerfil().trim().toUpperCase();
        if (!perfil.equals("ADMIN") && !perfil.equals("USER")) {
            throw new RuntimeException("Perfil inválido. Use ADMIN ou USER.");
        }

        usuario.setId(null); // este endpoint só cadastra, não sobrescreve usuários existentes
        usuario.setUsername(username);
        usuario.setPerfil(perfil);
        // Criptografa a senha com BCrypt antes de salvar no banco
        usuario.setSenha(passwordEncoder.encode(usuario.getSenha()));
        return repository.save(usuario);
    }

    public List<Usuario> listar() {
        return repository.findAll();
    }

    public void deletar(Long id) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Operador não encontrado."));

        // Impede que o sistema fique sem nenhum administrador
        if ("ADMIN".equalsIgnoreCase(usuario.getPerfil())) {
            long admins = repository.findAll().stream()
                    .filter(u -> "ADMIN".equalsIgnoreCase(u.getPerfil()))
                    .count();
            if (admins <= 1) {
                throw new RuntimeException("Não é possível excluir o último administrador do sistema.");
            }
        }
        repository.deleteById(id);
    }

    public Usuario buscarPorUsername(String username) {
        return repository.findByUsername(username);
    }
}