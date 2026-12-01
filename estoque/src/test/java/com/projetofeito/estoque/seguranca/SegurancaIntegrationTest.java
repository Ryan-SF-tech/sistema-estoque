package com.projetofeito.estoque.seguranca;

import com.projetofeito.estoque.infra.security.TokenService;
import com.projetofeito.estoque.model.Usuario;
import com.projetofeito.estoque.repository.UsuarioRepository;
import jakarta.servlet.Filter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Sobe a aplicação completa (com banco H2 em memória) e verifica as regras de acesso da API.
 */
@SpringBootTest
class SegurancaIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    @Qualifier("springSecurityFilterChain")
    private Filter springSecurityFilterChain;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private TokenService tokenService;

    private MockMvc mvc;
    private String tokenAdmin;
    private String tokenUser;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context)
                .addFilters(springSecurityFilterChain)
                .build();

        tokenAdmin = tokenService.gerarToken(garantirUsuario("teste.admin", "ADMIN"));
        tokenUser = tokenService.gerarToken(garantirUsuario("teste.operador", "USER"));
    }

    private Usuario garantirUsuario(String username, String perfil) {
        Usuario existente = usuarioRepository.findByUsername(username);
        if (existente != null) {
            return existente;
        }
        Usuario usuario = new Usuario();
        usuario.setUsername(username);
        usuario.setSenha(passwordEncoder.encode("senha123"));
        usuario.setPerfil(perfil);
        return usuarioRepository.save(usuario);
    }

    @Test
    @DisplayName("Sem token, a API deve responder 401")
    void semTokenRetorna401() throws Exception {
        mvc.perform(get("/pecas")).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Token inválido deve ser recusado com 401")
    void tokenInvalidoRetorna401() throws Exception {
        mvc.perform(get("/pecas").header("Authorization", "Bearer token-falso"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Login com credenciais corretas devolve o token e nunca a senha")
    void loginValidoDevolveToken() throws Exception {
        mvc.perform(post("/usuarios/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"teste.operador\",\"senha\":\"senha123\"}"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("\"token\"")))
                .andExpect(content().string(not(containsString("senha"))));
    }

    @Test
    @DisplayName("Login com senha errada deve responder 401")
    void loginInvalidoRetorna401() throws Exception {
        mvc.perform(post("/usuarios/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"teste.operador\",\"senha\":\"errada\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Operador (USER) acessa as telas do dia a dia")
    void userAcessaRotasComuns() throws Exception {
        mvc.perform(get("/pecas").header("Authorization", "Bearer " + tokenUser))
                .andExpect(status().isOk());
        mvc.perform(get("/categorias").header("Authorization", "Bearer " + tokenUser))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Operador (USER) não pode alterar cadastros administrativos nem gerenciar usuários")
    void userNaoAcessaRotasDeAdmin() throws Exception {
        mvc.perform(post("/categorias")
                        .header("Authorization", "Bearer " + tokenUser)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Categoria Proibida\"}"))
                .andExpect(status().isForbidden());

        mvc.perform(get("/usuarios").header("Authorization", "Bearer " + tokenUser))
                .andExpect(status().isForbidden());

        mvc.perform(post("/usuarios")
                        .header("Authorization", "Bearer " + tokenUser)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"invasor\",\"senha\":\"123456\",\"perfil\":\"ADMIN\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Cadastro de usuário sem login é bloqueado")
    void cadastroDeUsuarioSemLoginBloqueado() throws Exception {
        mvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"invasor\",\"senha\":\"123456\",\"perfil\":\"ADMIN\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Administrador pode criar categorias e listar usuários (sem expor senhas)")
    void adminAcessaRotasDeAdmin() throws Exception {
        mvc.perform(post("/categorias")
                        .header("Authorization", "Bearer " + tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Freios\"}"))
                .andExpect(status().isOk());

        mvc.perform(get("/usuarios").header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk())
                .andExpect(content().string(not(containsString("senha"))));
    }

    @Test
    @DisplayName("Erros de validação devolvem 400 com mensagem amigável")
    void erroDeValidacaoRetorna400() throws Exception {
        mvc.perform(post("/pecas")
                        .header("Authorization", "Bearer " + tokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"\",\"marca\":\"X\",\"preco\":10,\"quantidade\":1,\"categoriaId\":1,\"fornecedorId\":1}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(containsString("mensagem")));
    }
}
