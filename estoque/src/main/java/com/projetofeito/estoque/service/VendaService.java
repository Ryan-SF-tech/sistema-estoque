package com.projetofeito.estoque.service;

import com.projetofeito.estoque.dto.FaturamentoDTO;
import com.projetofeito.estoque.dto.ItemVendaDTO;
import com.projetofeito.estoque.dto.PecaMaisVendidaDTO;
import com.projetofeito.estoque.dto.VendaDTO;
import com.projetofeito.estoque.model.*;
import com.projetofeito.estoque.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.List;

@Service
public class VendaService {

    private final VendaRepository vendaRepository;
    private final ClienteRepository clienteRepository;
    private final PecaRepository pecaRepository;

    public VendaService(VendaRepository vendaRepository, ClienteRepository clienteRepository, PecaRepository pecaRepository) {
        this.vendaRepository = vendaRepository;
        this.clienteRepository = clienteRepository;
        this.pecaRepository = pecaRepository;
    }

    public List<Venda> listarTodos() {
        return vendaRepository.findAll();
    }

    @Transactional
    public Venda realizarVenda(VendaDTO dto) {
        Cliente cliente = clienteRepository.findById(dto.getClienteId())
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        Venda venda = new Venda();
        venda.setCliente(cliente);
        venda.setFormaPagamento(dto.getFormaPagamento());
        int parcelas = dto.getParcelas() != null ? dto.getParcelas() : 1;
        if (parcelas < 1 || parcelas > 12) {
            throw new RuntimeException("O número de parcelas deve estar entre 1 e 12.");
        }
        venda.setParcelas(parcelas);

        List<ItemVenda> itensVenda = new ArrayList<>();

        for (ItemVendaDTO itemDto : dto.getItens()) {
            Peca peca = pecaRepository.findById(itemDto.getPecaId())
                    .orElseThrow(() -> new RuntimeException("Peça não encontrada"));

            // Validar e dar baixa no estoque do produto
            if (peca.getQuantidade() < itemDto.getQuantidade()) {
                throw new RuntimeException("Estoque insuficiente para a peça: " + peca.getNome());
            }

            // Subtrai a quantidade do estoque da Peça
            peca.setQuantidade(peca.getQuantidade() - itemDto.getQuantidade());
            pecaRepository.save(peca);

            // Monta o item da venda
            ItemVenda item = new ItemVenda();
            item.setVenda(venda);
            item.setPeca(peca);
            item.setQuantidade(itemDto.getQuantidade());
            // Usa sempre o preço cadastrado da peça (o valor enviado pelo navegador poderia ser alterado)
            item.setPrecoUnitario(BigDecimal.valueOf(peca.getPreco()));

            itensVenda.add(item);
        }

        venda.setItens(itensVenda);
        return vendaRepository.save(venda);
    }

    @Transactional(readOnly = true)
    public FaturamentoDTO calcularFaturamento() {
        List<Venda> vendas = vendaRepository.findAll();

        BigDecimal faturamento = vendas.stream()
                .map(Venda::getValorTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long itensVendidos = vendas.stream()
                .flatMap(v -> v.getItens().stream())
                .mapToLong(ItemVenda::getQuantidade)
                .sum();

        BigDecimal ticketMedio = vendas.isEmpty()
                ? BigDecimal.ZERO
                : faturamento.divide(BigDecimal.valueOf(vendas.size()), 2, RoundingMode.HALF_UP);

        return new FaturamentoDTO(vendas.size(), faturamento, itensVendidos, ticketMedio);
    }

    @Transactional(readOnly = true)
    public List<PecaMaisVendidaDTO> rankingMaisVendidos() {
        Map<String, Long> ranking = new LinkedHashMap<>();
        for (Venda venda : vendaRepository.findAll()) {
            for (ItemVenda item : venda.getItens()) {
                String nome = item.getPeca() != null ? item.getPeca().getNome() : "Peça removida";
                ranking.merge(nome, (long) item.getQuantidade(), Long::sum);
            }
        }

        return ranking.entrySet().stream()
                .map(e -> new PecaMaisVendidaDTO(e.getKey(), e.getValue()))
                .sorted(Comparator.comparingLong(PecaMaisVendidaDTO::quantidade).reversed())
                .toList();
    }
}
