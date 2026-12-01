package com.projetofeito.estoque.infra;

import com.projetofeito.estoque.model.Usuario;
import com.projetofeito.estoque.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Cria o usuário administrador inicial (admin / 123456) quando o banco não tem nenhum usuário.
 * Roda em qualquer ambiente (local ou Docker). Troque a senha após o primeiro acesso.
 */
@Configuration
public class DockerDataSeeder {

    @Bean
    CommandLineRunner popularBancoDocker(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (usuarioRepository.count() == 0) {
                Usuario admin = new Usuario();
                admin.setUsername("admin");
                admin.setSenha(passwordEncoder.encode("123456"));
                admin.setPerfil("ADMIN");

                usuarioRepository.save(admin);
                System.out.println(">>> Usuário padrão 'admin' criado com sucesso!");
            }
        };
    }
}