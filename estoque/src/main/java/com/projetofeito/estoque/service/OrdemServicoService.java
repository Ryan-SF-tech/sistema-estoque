package com.projetofeito.estoque.service;

import com.projetofeito.estoque.dto.OrdemServicoDTO;
import com.projetofeito.estoque.model.*;
import com.projetofeito.estoque.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrdemServicoService {

    private final OrdemServicoRepository osRepository;
    private final ClienteRepository clienteRepository;
    private final VeiculoRepository veiculoRepository;
    private final MecanicoRepository mecanicoRepository;
    private final PecaRepository pecaRepository;

    public OrdemServicoService(OrdemServicoRepository osRepository,
                               ClienteRepository clienteRepository,
                               VeiculoRepository veiculoRepository,
                               MecanicoRepository mecanicoRepository,
                               PecaRepository pecaRepository) {
        this.osRepository = osRepository;
        this.clienteRepository = clienteRepository;
        this.veiculoRepository = veiculoRepository;
        this.mecanicoRepository = mecanicoRepository;
        this.pecaRepository = pecaRepository;
    }

    public List<OrdemServico> listarTodas() {
        return osRepository.findAll();
    }

    public OrdemServico buscarPorId(Long id) {
        return osRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ordem de Serviço não encontrada."));
    }

    @Transactional
    public OrdemServico criarOrdemServico(OrdemServicoDTO dto) {
        if (dto.getMecanicoId() == null) {
            throw new RuntimeException("O mecânico responsável é obrigatório.");
        }
        if (dto.getDefeitoRelatado() == null || dto.getDefeitoRelatado().trim().isEmpty()) {
            throw new RuntimeException("O defeito relatado é obrigatório.");
        }
        if (dto.getLaudoTecnico() == null || dto.getLaudoTecnico().trim().isEmpty()) {
            throw new RuntimeException("O laudo técnico é obrigatório.");
        }
        if (dto.getValorMaoDeObra() == null) {
            throw new RuntimeException("O valor da mão de obra é obrigatório.");
        }

        Cliente cliente = clienteRepository.findById(dto.getClienteId())
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado."));

        Veiculo veiculo = veiculoRepository.findById(dto.getVeiculoId())
                .orElseThrow(() -> new RuntimeException("Veículo não encontrado."));

        Mecanico mecanico = mecanicoRepository.findById(dto.getMecanicoId())
                .orElseThrow(() -> new RuntimeException("Mecânico não encontrado."));

        if (veiculo.getCliente() != null && cliente.getId() != null
                && !cliente.getId().equals(veiculo.getCliente().getId())) {
            throw new RuntimeException("O veículo informado não pertence a este cliente.");
        }

        OrdemServico os = new OrdemServico();
        os.setCliente(cliente);
        os.setVeiculo(veiculo);
        os.setMecanico(mecanico);
        os.setDefeitoRelatado(dto.getDefeitoRelatado().trim());
        os.setLaudoTecnico(dto.getLaudoTecnico().trim());
        os.setValorMaoDeObra(dto.getValorMaoDeObra());
        os.setStatus(OrdemServico.StatusOS.ORCAMENTO);

        BigDecimal totalPecas = BigDecimal.ZERO;

        if (dto.getItensPecas() != null && !dto.getItensPecas().isEmpty()) {
            for (OrdemServicoDTO.ItemDTO itemDto : dto.getItensPecas()) {
                Peca peca = pecaRepository.findById(itemDto.getPecaId())
                        .orElseThrow(() -> new RuntimeException("Peça não encontrada: ID " + itemDto.getPecaId()));

                BigDecimal precoPecaBD = BigDecimal.valueOf(peca.getPreco());

                ItemServicoPeca item = new ItemServicoPeca();
                item.setOrdemServico(os);
                item.setPeca(peca);
                item.setQuantidade(itemDto.getQuantidade());
                item.setPrecoUnitario(precoPecaBD);

                os.getItensPecas().add(item);

                BigDecimal subtotal = precoPecaBD.multiply(BigDecimal.valueOf(itemDto.getQuantidade()));
                totalPecas = totalPecas.add(subtotal);
            }
        }

        os.setValorTotal(os.getValorMaoDeObra().add(totalPecas));
        return osRepository.save(os);
    }

    @Transactional
    public OrdemServico atualizarStatus(Long id, OrdemServico.StatusOS novoStatus) {
        OrdemServico os = buscarPorId(id);

        if (novoStatus == null) {
            throw new RuntimeException("O novo status é obrigatório.");
        }
        if (os.getStatus() == OrdemServico.StatusOS.CONCLUIDO || os.getStatus() == OrdemServico.StatusOS.CANCELADO) {
            throw new RuntimeException("Esta OS já está " + os.getStatus().name().toLowerCase()
                    + " e não pode mais ter o status alterado.");
        }

        if (novoStatus == OrdemServico.StatusOS.CONCLUIDO && os.getStatus() != OrdemServico.StatusOS.CONCLUIDO) {
            for (ItemServicoPeca item : os.getItensPecas()) {
                Peca peca = item.getPeca();
                if (peca.getQuantidade() < item.getQuantidade()) {
                    throw new RuntimeException("Estoque insuficiente para a peça: " + peca.getNome());
                }
                peca.setQuantidade(peca.getQuantidade() - item.getQuantidade());
                pecaRepository.save(peca);
            }
            os.setDataFechamento(LocalDateTime.now());
        } else if (novoStatus == OrdemServico.StatusOS.CANCELADO) {
            os.setDataFechamento(LocalDateTime.now());
        }

        os.setStatus(novoStatus);
        return osRepository.save(os);
    }

    @Transactional
    public void deletar(Long id) {
        buscarPorId(id);
        osRepository.deleteById(id);
    }
}
