package com.projetofeito.estoque.controller;

import com.projetofeito.estoque.dto.LoginDTO;
import com.projetofeito.estoque.dto.TokenDTO;
import com.projetofeito.estoque.infra.security.TokenService;
import com.projetofeito.estoque.model.Usuario;
import com.projetofeito.estoque.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

    private final UsuarioService service;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public UsuarioController(UsuarioService service, PasswordEncoder passwordEncoder, TokenService tokenService) {
        this.service = service;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginDTO data) {
        Usuario usuario = service.buscarPorUsername(data.getUsername());

        if (usuario == null || !passwordEncoder.matches(data.getSenha(), usuario.getSenha())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensagem", "Usuário ou senha inválidos."));
        }

        return ResponseEntity.ok(new TokenDTO(tokenService.gerarToken(usuario), usuario));
    }

    @GetMapping
    public List<Usuario> listar() {
        return service.listar();
    }

    @PostMapping
    public Usuario cadastrar(@RequestBody Usuario usuario) {
        return service.salvar(usuario);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
