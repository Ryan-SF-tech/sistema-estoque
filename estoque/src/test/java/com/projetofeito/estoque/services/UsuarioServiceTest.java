package com.projetofeito.estoque.services;

import com.projetofeito.estoque.model.Usuario;
import com.projetofeito.estoque.repository.UsuarioRepository;
import com.projetofeito.estoque.service.UsuarioService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository repository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    private UsuarioService service;

    @BeforeEach
    void setUp() {
        service = new UsuarioService(repository, passwordEncoder);
    }

    private Usuario usuario(String username, String senha, String perfil) {
        Usuario u = new Usuario();
        u.setUsername(username);
        u.setSenha(senha);
        u.setPerfil(perfil);
        return u;
    }

    @Test
    @DisplayName("Deve criptografar a senha e normalizar o perfil ao cadastrar")
    void deveCriptografarSenhaAoCadastrar() {
        when(repository.findByUsername("joao")).thenReturn(null);
        when(repository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

        Usuario salvo = service.salvar(usuario("  joao ", "segredo123", "user"));

        assertEquals("joao", salvo.getUsername());
        assertEquals("USER", salvo.getPerfil());
        assertNotEquals("segredo123", salvo.getSenha(), "A senha não pode ser salva em texto puro");
        assertTrue(passwordEncoder.matches("segredo123", salvo.getSenha()));
    }

    @Test
    @DisplayName("Deve recusar nome de usuário duplicado")
    void deveRecusarUsuarioDuplicado() {
        when(repository.findByUsername("joao")).thenReturn(usuario("joao", "x", "USER"));

        assertThrows(RuntimeException.class, () -> service.salvar(usuario("joao", "segredo123", "USER")));
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Deve recusar senha curta e perfil inválido")
    void deveRecusarDadosInvalidos() {
        assertThrows(RuntimeException.class, () -> service.salvar(usuario("joao", "123", "USER")));

        when(repository.findByUsername("maria")).thenReturn(null);
        assertThrows(RuntimeException.class, () -> service.salvar(usuario("maria", "segredo123", "SUPERUSER")));

        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Não deve permitir excluir o último administrador")
    void naoDeveExcluirUltimoAdmin() {
        Usuario admin = usuario("admin", "x", "ADMIN");
        admin.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(admin));
        when(repository.findAll()).thenReturn(List.of(admin, usuario("joao", "x", "USER")));

        assertThrows(RuntimeException.class, () -> service.deletar(1L));
        verify(repository, never()).deleteById(any());
    }

    @Test
    @DisplayName("Deve permitir excluir um administrador quando existir outro")
    void deveExcluirAdminQuandoHouverOutro() {
        Usuario admin = usuario("admin", "x", "ADMIN");
        admin.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(admin));
        when(repository.findAll()).thenReturn(List.of(admin, usuario("gerente", "x", "ADMIN")));

        service.deletar(1L);

        verify(repository).deleteById(1L);
    }
}
