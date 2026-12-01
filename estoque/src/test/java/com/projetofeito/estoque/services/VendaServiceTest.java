package com.projetofeito.estoque.services;

import com.projetofeito.estoque.dto.ItemVendaDTO;
import com.projetofeito.estoque.dto.VendaDTO;
import com.projetofeito.estoque.model.Cliente;
import com.projetofeito.estoque.model.Peca;
import com.projetofeito.estoque.model.Venda;
import com.projetofeito.estoque.repository.ClienteRepository;
import com.projetofeito.estoque.repository.PecaRepository;
import com.projetofeito.estoque.repository.VendaRepository;
import com.projetofeito.estoque.service.VendaService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VendaServiceTest {

    @Mock
    private VendaRepository vendaRepository;

    @Mock
    private ClienteRepository clienteRepository;

    @Mock
    private PecaRepository pecaRepository;

    @InjectMocks
    private VendaService vendaService;

    private Peca pastilha;

    @BeforeEach
    void setUp() {
        pastilha = new Peca();
        pastilha.setId(1L);
        pastilha.setNome("Pastilha de Freio");
        pastilha.setPreco(89.90);
        pastilha.setQuantidade(10);
    }

    private VendaDTO novaVenda(int quantidade, String precoEnviado) {
        ItemVendaDTO item = new ItemVendaDTO();
        item.setPecaId(1L);
        item.setQuantidade(quantidade);
        item.setPrecoUnitario(new BigDecimal(precoEnviado));

        VendaDTO dto = new VendaDTO();
        dto.setClienteId(1L);
        dto.setFormaPagamento("PIX");
        dto.setItens(List.of(item));
        return dto;
    }

    @Test
    @DisplayName("Deve dar baixa no estoque e calcular o total da venda")
    void deveDarBaixaNoEstoqueECalcularTotal() {
        when(clienteRepository.findById(1L)).thenReturn(Optional.of(new Cliente()));
        when(pecaRepository.findById(1L)).thenReturn(Optional.of(pastilha));
        when(vendaRepository.save(any(Venda.class))).thenAnswer(inv -> inv.getArgument(0));

        Venda venda = vendaService.realizarVenda(novaVenda(3, "89.90"));

        assertEquals(7, pastilha.getQuantidade(), "O estoque deve cair de 10 para 7");
        assertEquals(0, new BigDecimal("269.70").compareTo(venda.getValorTotal()));
        assertEquals(Integer.valueOf(1), venda.getParcelas(), "Sem parcelas informadas, deve ser à vista (1x)");
        verify(pecaRepository).save(pastilha);
    }

    @Test
    @DisplayName("Deve usar o preço cadastrado da peça, ignorando o preço enviado pelo navegador")
    void deveIgnorarPrecoEnviadoPeloCliente() {
        when(clienteRepository.findById(1L)).thenReturn(Optional.of(new Cliente()));
        when(pecaRepository.findById(1L)).thenReturn(Optional.of(pastilha));
        when(vendaRepository.save(any(Venda.class))).thenAnswer(inv -> inv.getArgument(0));

        Venda venda = vendaService.realizarVenda(novaVenda(1, "0.01"));

        assertEquals(0, new BigDecimal("89.90").compareTo(venda.getItens().get(0).getPrecoUnitario()));
        assertEquals(0, new BigDecimal("89.90").compareTo(venda.getValorTotal()));
    }

    @Test
    @DisplayName("Deve recusar a venda quando não houver estoque suficiente")
    void deveRecusarVendaSemEstoque() {
        when(clienteRepository.findById(1L)).thenReturn(Optional.of(new Cliente()));
        when(pecaRepository.findById(1L)).thenReturn(Optional.of(pastilha));

        RuntimeException erro = assertThrows(RuntimeException.class,
                () -> vendaService.realizarVenda(novaVenda(11, "89.90")));

        assertTrue(erro.getMessage().contains("Estoque insuficiente"));
        assertEquals(10, pastilha.getQuantidade(), "O estoque não pode ser alterado");
        verify(vendaRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve recusar parcelamento fora do intervalo de 1 a 12")
    void deveRecusarParcelasInvalidas() {
        when(clienteRepository.findById(1L)).thenReturn(Optional.of(new Cliente()));

        VendaDTO dto = novaVenda(1, "89.90");
        dto.setFormaPagamento("CARTAO_CREDITO");
        dto.setParcelas(13);

        assertThrows(RuntimeException.class, () -> vendaService.realizarVenda(dto));
        verify(vendaRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve recusar venda para cliente inexistente")
    void deveRecusarClienteInexistente() {
        when(clienteRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> vendaService.realizarVenda(novaVenda(1, "89.90")));
        verifyNoInteractions(pecaRepository);
    }
}
