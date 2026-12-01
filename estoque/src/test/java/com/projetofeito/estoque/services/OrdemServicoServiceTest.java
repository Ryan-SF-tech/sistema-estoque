package com.projetofeito.estoque.services;

import com.projetofeito.estoque.dto.OrdemServicoDTO;
import com.projetofeito.estoque.model.*;
import com.projetofeito.estoque.repository.*;
import com.projetofeito.estoque.service.OrdemServicoService;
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
class OrdemServicoServiceTest {

    @Mock
    private OrdemServicoRepository osRepository;

    @Mock
    private ClienteRepository clienteRepository;

    @Mock
    private VeiculoRepository veiculoRepository;

    @Mock
    private MecanicoRepository mecanicoRepository;

    @Mock
    private PecaRepository pecaRepository;

    @InjectMocks
    private OrdemServicoService osService;

    @Test
    @DisplayName("1. Deve descontar corretamente a quantidade da peça no estoque ao concluir a OS")
    void deveDescontarEstoqueQuandoConcluirOrdemServico() {
        // Cenário: peça com 10 unidades em estoque e OS em orçamento usando 3 unidades
        Peca filtro = new Peca();
        filtro.setId(1L);
        filtro.setNome("Filtro de Óleo");
        filtro.setQuantidade(10);

        ItemServicoPeca item = new ItemServicoPeca();
        item.setPeca(filtro);
        item.setQuantidade(3);

        OrdemServico os = new OrdemServico();
        os.setId(100L);
        os.setStatus(OrdemServico.StatusOS.ORCAMENTO);
        os.getItensPecas().add(item);

        when(osRepository.findById(100L)).thenReturn(Optional.of(os));
        when(osRepository.save(any(OrdemServico.class))).thenAnswer(inv -> inv.getArgument(0));

        // Ação: altera status para CONCLUIDO
        OrdemServico resultado = osService.atualizarStatus(100L, OrdemServico.StatusOS.CONCLUIDO);

        // Verificação: estoque cai de 10 para 7, data de fechamento preenchida e alterações salvas
        assertEquals(7, filtro.getQuantidade(), "O estoque deveria ser reduzido de 10 para 7");
        assertEquals(OrdemServico.StatusOS.CONCLUIDO, resultado.getStatus());
        assertNotNull(resultado.getDataFechamento(), "A data de fechamento deve ser registrada ao concluir");
        verify(pecaRepository, times(1)).save(filtro);
        verify(osRepository, times(1)).save(os);
    }

    @Test
    @DisplayName("2. Deve lançar exceção e impedir o salvamento quando o estoque for insuficiente")
    void deveLancarExcecaoQuandoEstoqueForInsuficiente() {
        // Cenário: apenas 2 unidades disponíveis, mas OS exige 5 unidades
        Peca pastilha = new Peca();
        pastilha.setId(2L);
        pastilha.setNome("Pastilha de Freio");
        pastilha.setQuantidade(2);

        ItemServicoPeca item = new ItemServicoPeca();
        item.setPeca(pastilha);
        item.setQuantidade(5);

        OrdemServico os = new OrdemServico();
        os.setId(101L);
        os.setStatus(OrdemServico.StatusOS.EM_ANDAMENTO);
        os.getItensPecas().add(item);

        when(osRepository.findById(101L)).thenReturn(Optional.of(os));

        // Ação e Verificação: lança exceção e não salva nada no banco
        RuntimeException excecao = assertThrows(RuntimeException.class, () -> {
            osService.atualizarStatus(101L, OrdemServico.StatusOS.CONCLUIDO);
        });

        assertTrue(excecao.getMessage().contains("Estoque insuficiente"));
        assertEquals(2, pastilha.getQuantidade(), "O estoque original não deve ser alterado");
        verify(pecaRepository, never()).save(any());
        verify(osRepository, never()).save(any());
    }

    @Test
    @DisplayName("3. Deve calcular o valor total somando mão de obra e peças (preço x quantidade)")
    void deveCalcularValorTotalAoCriarOrdemServico() {
        // Cenário: 2 velas de R$ 35,50 (R$ 71,00) + R$ 120,00 de mão de obra = R$ 191,00
        Peca vela = new Peca();
        vela.setId(3L);
        vela.setNome("Vela de Ignição");
        vela.setPreco(35.50);

        OrdemServicoDTO.ItemDTO itemDto = new OrdemServicoDTO.ItemDTO();
        itemDto.setPecaId(3L);
        itemDto.setQuantidade(2);

        OrdemServicoDTO dto = new OrdemServicoDTO();
        dto.setClienteId(1L);
        dto.setVeiculoId(1L);
        dto.setMecanicoId(1L);
        dto.setDefeitoRelatado("Falha na ignição");
        dto.setLaudoTecnico("Substituição de velas");
        dto.setValorMaoDeObra(new BigDecimal("120.00"));
        dto.setItensPecas(List.of(itemDto));

        when(clienteRepository.findById(1L)).thenReturn(Optional.of(new Cliente()));
        when(veiculoRepository.findById(1L)).thenReturn(Optional.of(new Veiculo()));
        when(mecanicoRepository.findById(1L)).thenReturn(Optional.of(new Mecanico()));
        when(pecaRepository.findById(3L)).thenReturn(Optional.of(vela));
        when(osRepository.save(any(OrdemServico.class))).thenAnswer(inv -> inv.getArgument(0));

        // Ação: cria a Ordem de Serviço
        OrdemServico osCriada = osService.criarOrdemServico(dto);

        // Verificação: valorTotal = 191.00 e status inicial = ORCAMENTO
        assertEquals(0, new BigDecimal("191.00").compareTo(osCriada.getValorTotal()),
                "O valor total deve ser exatamente R$ 191,00");
        assertEquals(OrdemServico.StatusOS.ORCAMENTO, osCriada.getStatus());
        verify(osRepository, times(1)).save(any(OrdemServico.class));
    }

    @Test
    @DisplayName("4. Não deve permitir alterar o status de uma OS já concluída (evita baixa de estoque duplicada/inconsistente)")
    void naoDevePermitirAlterarStatusDeOsConcluida() {
        Peca filtro = new Peca();
        filtro.setNome("Filtro de Ar");
        filtro.setQuantidade(10);

        ItemServicoPeca item = new ItemServicoPeca();
        item.setPeca(filtro);
        item.setQuantidade(2);

        OrdemServico os = new OrdemServico();
        os.setId(102L);
        os.setStatus(OrdemServico.StatusOS.CONCLUIDO);
        os.getItensPecas().add(item);

        when(osRepository.findById(102L)).thenReturn(Optional.of(os));

        assertThrows(RuntimeException.class,
                () -> osService.atualizarStatus(102L, OrdemServico.StatusOS.CONCLUIDO));
        assertThrows(RuntimeException.class,
                () -> osService.atualizarStatus(102L, OrdemServico.StatusOS.ORCAMENTO));

        assertEquals(10, filtro.getQuantidade(), "O estoque não pode ser descontado novamente");
        verify(pecaRepository, never()).save(any());
        verify(osRepository, never()).save(any());
    }
}
