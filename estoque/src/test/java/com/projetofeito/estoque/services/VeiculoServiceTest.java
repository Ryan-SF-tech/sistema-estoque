package com.projetofeito.estoque.services;

import com.projetofeito.estoque.model.Cliente;
import com.projetofeito.estoque.model.Veiculo;
import com.projetofeito.estoque.repository.ClienteRepository;
import com.projetofeito.estoque.repository.VeiculoRepository;
import com.projetofeito.estoque.service.VeiculoService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VeiculoServiceTest {

    @Mock
    private VeiculoRepository veiculoRepository;

    @Mock
    private ClienteRepository clienteRepository;

    @InjectMocks
    private VeiculoService service;

    private Veiculo veiculo(String placa) {
        Cliente cliente = new Cliente();
        cliente.setId(1L);

        Veiculo v = new Veiculo();
        v.setPlaca(placa);
        v.setMarca("Fiat");
        v.setModelo("Uno");
        v.setAno(2015);
        v.setCliente(cliente);
        return v;
    }

    @Test
    @DisplayName("Deve padronizar a placa em maiúsculas ao cadastrar")
    void devePadronizarPlaca() {
        Cliente cliente = new Cliente();
        cliente.setId(1L);
        when(veiculoRepository.findByPlaca("ABC1D23")).thenReturn(Optional.empty());
        when(clienteRepository.findById(1L)).thenReturn(Optional.of(cliente));
        when(veiculoRepository.save(any(Veiculo.class))).thenAnswer(inv -> inv.getArgument(0));

        Veiculo salvo = service.salvar(veiculo(" abc1d23 "));

        assertEquals("ABC1D23", salvo.getPlaca());
        assertSame(cliente, salvo.getCliente());
    }

    @Test
    @DisplayName("Deve recusar placa já cadastrada em outro veículo")
    void deveRecusarPlacaDuplicada() {
        Veiculo existente = veiculo("ABC1D23");
        existente.setId(99L);
        when(veiculoRepository.findByPlaca("ABC1D23")).thenReturn(Optional.of(existente));

        RuntimeException erro = assertThrows(RuntimeException.class, () -> service.salvar(veiculo("abc1d23")));

        assertTrue(erro.getMessage().contains("ABC1D23"));
        verify(veiculoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve exigir cliente vinculado ao veículo")
    void deveExigirCliente() {
        Veiculo semCliente = veiculo("XYZ9A87");
        semCliente.setCliente(null);

        assertThrows(RuntimeException.class, () -> service.salvar(semCliente));
        verify(veiculoRepository, never()).save(any());
    }
}
