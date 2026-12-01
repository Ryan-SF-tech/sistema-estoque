package com.projetofeito.estoque.service;

import com.projetofeito.estoque.model.Cliente;
import com.projetofeito.estoque.model.Veiculo;
import com.projetofeito.estoque.repository.ClienteRepository;
import com.projetofeito.estoque.repository.VeiculoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VeiculoService {

    private final VeiculoRepository veiculoRepository;
    private final ClienteRepository clienteRepository;

    public VeiculoService(VeiculoRepository veiculoRepository, ClienteRepository clienteRepository) {
        this.veiculoRepository = veiculoRepository;
        this.clienteRepository = clienteRepository;
    }

    public List<Veiculo> listarTodos() {
        return veiculoRepository.findAll();
    }

    public List<Veiculo> listarPorCliente(Long clienteId) {
        return veiculoRepository.findByClienteId(clienteId);
    }

    public Veiculo buscarPorId(Long id) {
        return veiculoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Veículo não encontrado."));
    }

    @Transactional
    public Veiculo salvar(Veiculo veiculo) {
        veiculo.setId(null);
        validarENormalizar(veiculo, null);
        return veiculoRepository.save(veiculo);
    }

    @Transactional
    public Veiculo atualizar(Long id, Veiculo dados) {
        Veiculo existente = buscarPorId(id);
        validarENormalizar(dados, id);

        existente.setPlaca(dados.getPlaca());
        existente.setMarca(dados.getMarca());
        existente.setModelo(dados.getModelo());
        existente.setAno(dados.getAno());
        existente.setCor(dados.getCor());
        existente.setQuilometragem(dados.getQuilometragem());
        existente.setCliente(dados.getCliente());
        return veiculoRepository.save(existente);
    }

    @Transactional
    public void deletar(Long id) {
        buscarPorId(id);
        veiculoRepository.deleteById(id);
        veiculoRepository.flush(); // força o banco a validar vínculos agora (vira erro 409 amigável)
    }

    private void validarENormalizar(Veiculo veiculo, Long idAtual) {
        if (veiculo.getPlaca() == null || veiculo.getPlaca().trim().isEmpty()) {
            throw new RuntimeException("A placa é obrigatória para cadastrar o veículo.");
        }
        if (veiculo.getMarca() == null || veiculo.getMarca().trim().isEmpty()) {
            throw new RuntimeException("A marca é obrigatória para cadastrar o veículo.");
        }
        if (veiculo.getModelo() == null || veiculo.getModelo().trim().isEmpty()) {
            throw new RuntimeException("O modelo é obrigatório para cadastrar o veículo.");
        }
        if (veiculo.getAno() == null) {
            throw new RuntimeException("O ano é obrigatório para cadastrar o veículo.");
        }
        if (veiculo.getCliente() == null || veiculo.getCliente().getId() == null) {
            throw new RuntimeException("O cliente é obrigatório para cadastrar o veículo.");
        }

        veiculo.setPlaca(veiculo.getPlaca().trim().toUpperCase());
        veiculo.setMarca(veiculo.getMarca().trim());
        veiculo.setModelo(veiculo.getModelo().trim());

        veiculoRepository.findByPlaca(veiculo.getPlaca())
                .filter(outro -> !outro.getId().equals(idAtual))
                .ifPresent(outro -> {
                    throw new RuntimeException("Já existe um veículo cadastrado com a placa " + veiculo.getPlaca() + ".");
                });

        Long clienteId = veiculo.getCliente().getId();
        Cliente cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado com ID: " + clienteId));
        veiculo.setCliente(cliente);
    }
}
