# Armazém: Sistema de Gestão de Estoque e Oficina

[![CI](https://github.com/Ryan-SF-tech/sistema-estoque/actions/workflows/ci.yml/badge.svg)](https://github.com/Ryan-SF-tech/sistema-estoque/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

Sistema web completo para **autopeças e oficinas mecânicas**: controle de estoque de peças, balcão de vendas com baixa automática no estoque, ordens de serviço, cadastro de clientes e veículos, e relatórios gerenciais.

Projeto full stack com **API REST em Spring Boot** e **frontend em Angular**, autenticação **JWT** com controle de acesso por perfil e ambiente completo em **Docker**.

## Telas

| Login | Estoque de peças |
|---|---|
| ![Login](docs/prints/01-login.jpg) | ![Estoque de peças](docs/prints/02-pecas.jpg) |

| Balcão de vendas | Ordens de serviço |
|---|---|
| ![Balcão de vendas](docs/prints/03-vendas.jpg) | ![Ordens de serviço](docs/prints/04-ordens-servico.jpg) |

| Relatórios gerenciais | Ranking de peças mais vendidas |
|---|---|
| ![Relatórios gerenciais](docs/prints/05-relatorios.jpg) | ![Ranking de peças mais vendidas](docs/prints/06-ranking-mais-vendidas.jpg) |

> Os dados exibidos nas telas são fictícios.

## Funcionalidades

- **Autenticação JWT** com dois perfis de acesso:
  - `ADMIN`: acesso total, incluindo categorias, fornecedores, mecânicos e operadores.
  - `USER`: operação do dia a dia (peças, vendas, clientes, veículos, OS e relatórios).
- **Estoque de peças**: cadastro com categoria e fornecedor, busca e edição.
- **Balcão de vendas**: carrinho, formas de pagamento (dinheiro, PIX, débito, crédito em até 12x), **baixa automática no estoque** e emissão de recibo.
- **Ordens de serviço**: fluxo `Orçamento → Em andamento → Concluída / Cancelada`, peças utilizadas, mão de obra, cálculo do total e impressão da OS. O estoque só é baixado na conclusão e não pode ser baixado duas vezes.
- **Clientes e veículos**: veículos vinculados ao cliente, com placa única.
- **Relatórios**: faturamento, ticket médio, itens vendidos, ranking das peças mais vendidas e alerta de estoque baixo, com filtro por período e impressão.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Java 17, Spring Boot 4, Spring Security, Spring Data JPA / Hibernate, Bean Validation, JWT (jjwt), Lombok |
| Banco de dados | PostgreSQL 15 (H2 em memória nos testes) |
| Frontend | Angular 21 (standalone components, control flow `@if`/`@for`), TypeScript, RxJS |
| Testes | JUnit 5 + Mockito (backend), Vitest (frontend) |
| Infra | Docker, Docker Compose, Nginx |

## Como executar

### Opção 1: Docker (recomendado)

Pré-requisito: [Docker](https://www.docker.com/) instalado.

```bash
# (opcional) personalize senhas e a chave JWT
cp .env.example .env

docker compose up --build
```

| Serviço | Endereço |
|---|---|
| Frontend | http://localhost:4200 |
| API | http://localhost:8080 |
| PostgreSQL | localhost:5432 |

### Opção 2: Localmente

Pré-requisitos: Java 17+, Node.js 20+ e um PostgreSQL rodando com o banco `estoque_db`.

```bash
# Backend
cd estoque
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run

# Frontend (em outro terminal)
cd sistema-gestao-frontend
npm install
npm start
```

As credenciais do banco podem ser alteradas pelas variáveis `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` e `JWT_SECRET`. Veja o arquivo `estoque/src/main/resources/application.properties`.

## Acesso de demonstração

Ao iniciar com o banco vazio, o sistema cria automaticamente um administrador:

| Usuário | Senha |
|---|---|
| `admin` | `123456` |

> Credencial apenas para demonstração. Em um ambiente real, crie outro administrador e remova este.

## Testes

```bash
cd estoque && ./mvnw test                   # backend
cd sistema-gestao-frontend && npm test      # frontend
```

O que é testado:

- **Regras de negócio** (JUnit + Mockito): baixa de estoque na venda e na OS, bloqueio por estoque insuficiente, preço da venda sempre vindo do cadastro, OS finalizada não pode mudar de status, placa duplicada, senha criptografada e proteção do último administrador.
- **Segurança, ponta a ponta** (`SegurancaIntegrationTest`): sobe a aplicação com banco H2 e verifica 401 sem token, 403 para operador em rotas de administrador, login e que a senha nunca aparece nas respostas.
- **Frontend** (Vitest): guarda de rotas, interceptor de autenticação e tratamento de erros HTTP.

## Estrutura do projeto

```
.
├── docker-compose.yml          # Postgres + backend + frontend
├── .env.example                # variáveis de ambiente de exemplo
├── estoque/                    # API REST (Spring Boot)
│   ├── api-exemplos.http       # requisições de exemplo
│   └── src/main/java/com/projetofeito/estoque/
│       ├── controller/         # endpoints REST
│       ├── service/            # regras de negócio
│       ├── repository/         # acesso a dados (Spring Data JPA)
│       ├── model/              # entidades JPA
│       ├── dto/                # objetos de entrada com validação
│       └── infra/              # segurança (JWT), tratamento de erros, dados iniciais
└── sistema-gestao-frontend/    # aplicação Angular
    └── src/app/
        ├── paginas/            # telas (peças, vendas, OS, relatórios...)
        ├── components/         # componentes compartilhados (menu lateral)
        ├── layouts/            # layout principal
        └── utils/              # utilitários (tratamento de erros HTTP)
    └── src/environments/       # URL da API (altere aqui para apontar para outro backend)
```

## Principais endpoints

| Método | Rota | Descrição | Acesso |
|---|---|---|---|
| POST | `/usuarios/login` | Autenticação (retorna o token JWT) | Público |
| GET/POST/PUT/DELETE | `/pecas` | Estoque de peças | Logado |
| GET | `/pecas/relatorios/estoque-baixo` | Peças com menos de 5 unidades | Logado |
| GET/POST | `/vendas` | Vendas (POST dá baixa no estoque) | Logado |
| GET | `/vendas/relatorios/faturamento`, `/vendas/relatorios/mais-vendidos` | Indicadores de vendas | Logado |
| GET/POST/DELETE | `/ordens-servico` | Ordens de serviço | Logado |
| PUT | `/ordens-servico/{id}/status?novoStatus=` | Altera o status da OS | Logado |
| GET/POST/PUT/DELETE | `/clientes`, `/veiculos` | Clientes e veículos | Logado |
| POST/PUT/DELETE | `/categorias`, `/fornecedores`, `/mecanicos` | Cadastros administrativos | ADMIN |
| GET/POST/DELETE | `/usuarios` | Gestão de operadores | ADMIN |

Todas as rotas, exceto o login, exigem o cabeçalho `Authorization: Bearer <token>`.

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
