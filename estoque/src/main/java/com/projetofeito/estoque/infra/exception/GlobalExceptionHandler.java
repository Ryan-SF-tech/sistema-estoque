package com.projetofeito.estoque.infra.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private ResponseEntity<Map<String, Object>> resposta(HttpStatus status, String erro, String mensagem) {
        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", LocalDateTime.now());
        body.put("status", status.value());
        body.put("erro", erro);
        body.put("mensagem", mensagem);
        return ResponseEntity.status(status).body(body);
    }

    // Erros de validação (@Valid) nos DTOs
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidacao(MethodArgumentNotValidException ex) {
        String mensagem = ex.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .findFirst()
                .orElse("Dados inválidos.");
        return resposta(HttpStatus.BAD_REQUEST, "Dados Inválidos", mensagem);
    }

    // JSON mal formado ou tipo errado (ex.: texto em campo numérico)
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleJsonInvalido(HttpMessageNotReadableException ex) {
        return resposta(HttpStatus.BAD_REQUEST, "Dados Inválidos",
                "O corpo da requisição está mal formatado ou contém valores inválidos.");
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleParametroInvalido(MethodArgumentTypeMismatchException ex) {
        return resposta(HttpStatus.BAD_REQUEST, "Dados Inválidos",
                "Valor inválido para o parâmetro '" + ex.getName() + "'.");
    }

    // Exclusão de registro que ainda está em uso (ex.: cliente com vendas) ou valor duplicado (ex.: placa)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleIntegridade(DataIntegrityViolationException ex) {
        return resposta(HttpStatus.CONFLICT, "Conflito de Dados",
                "Operação não permitida: o registro está vinculado a outros dados (vendas, OS, peças, veículos) "
                        + "ou já existe um cadastro com esse valor único.");
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNaoEncontrado(NoResourceFoundException ex) {
        return resposta(HttpStatus.NOT_FOUND, "Não Encontrado", "Recurso não encontrado.");
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
        return resposta(HttpStatus.BAD_REQUEST, "Requisição Inválida / Regra de Negócio", ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(Exception ex) {
        // Não expõe detalhes internos (SQL, stack) para o cliente
        ex.printStackTrace();
        return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Erro Interno no Servidor",
                "Ocorreu um erro inesperado. Tente novamente.");
    }
}
