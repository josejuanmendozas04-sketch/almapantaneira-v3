<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

require_once "../../controller/Projeto.php";
require_once "../../controller/TipoDoacao.php";

$objProjeto = new Projeto();
$listaProjetos = $objProjeto->listarTodos();

$objTipoDoacao = new TipoDoacao();
$listarTipo = $objTipoDoacao->listarTodas();


$scriptsPagina = [
    "../js/cadastro-doacao.js",
    "../js/mascara-validacao.js",
    "../js/upload-comprovantes-doacao.js",
    "../js/modal-tipo-doacao.js",
    "../js/modal-confirmacao.js",
    "../js/form-doador.js",
    "../js/mascara-endereco.js",
    "../js/form-projeto.js",
    "../js/modal-tipo-projeto.js"
    ];

echo loadHeader("Cadastro De Doações - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/cadastro-doacao.css">

<section class="content-header">
    <div>
        <h1>Doação</h1>
        <p> Gerenciar e Cadastrar Doação </p>
    </div>
    <a href="listagem-doacao.php" class="btn-outline" onclick="confirmarVoltar(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">

  <div class="form-title">
      <h2>Cadastrar Doação</h2>
  </div>

  <form id="formCadastro" data-avisos="na-tela" novalidate>
    <div class="form-grid-3" style="margin-bottom: 24px;">

            <!-- Fornecedor (autocompletar) -->
        <div class="form-field" style="position: relative;">
            <div class="label-with-button">
                    <label for="nome_doador" class="campo-obrigatorio">Doador</label>
                    <button type="button" id="btnNovoDoador" class="btn-add" title="Cadastrar doador" aria-label="Cadastrar doador">
                        <i class="bi bi-plus-lg"></i>
                    </button>
            </div>
            <input type="text" id="nome_doador" placeholder="Nome do doador" autocomplete="off">
            <input type="hidden" id="id_doador" name="id_doador" value="">
            <div id="sugestoes_doadores"></div>
        </div>


        <div class="form-field">

            <div class="label-with-button">
                    <label for="tipo" class="campo-obrigatorio">Tipo de Doação</label>

                    <button
                        type="button"
                        id="btnAdicionarTipo"
                        class="btn-add"
                        title="Adicionar Tipo Categoria"
                        aria-label="Adicionar Tipo Categoria">
                        <i class="bi bi-plus-lg"></i>
                    </button>
                </div>


             <select id="tipo" name="tipo" required>
                <option value="" disabled selected hidden>Selecione o tipo</option>
                <?php foreach ($listarTipo as $tipo): ?>
                    <option value="<?= htmlspecialchars($tipo['descricao']) ?>">
                        <?= htmlspecialchars($tipo['descricao']) ?>
                    </option>
                <?php endforeach; ?>
            </select>
        </div>

         <div class="form-field">
            <div class="label-with-button">
                <label for="projeto">Projeto</label>
                <button type="button" id="btnNovoProjeto" class="btn-add" title="Cadastrar projeto" aria-label="Cadastrar projeto">
                    <i class="bi bi-plus-lg"></i>
                </button>
            </div>
            <select id="projeto" name="id_projeto">
                <option value="" selected>Sem projeto</option>
                <?php foreach ($listaProjetos as $projeto): ?>
                    <option value="<?php echo $projeto['id_projeto']; ?>">
                        <?php echo $projeto['nome']; ?>
                    </option>
                <?php endforeach; ?>
            </select>
        </div>

        <div class="form-field">
            <label for="valor" class="campo-obrigatorio">Valor da Doação</label>
            <input type="number" step="0.01" min="0.01" id="valor" name="valor" placeholder="R$ 2.500,00">
        </div>

        <div class="form-field">
            <label for="forma_pagamento" class="campo-obrigatorio">Forma de Recibo</label>
            <select id="forma_pagamento" name="forma_pagamento" required>
                <option value=""disabled selected hidden>Selecione o tipo</option>
                <option>Transferência Bancária</option>
                <option>PIX</option>
                <option>Dinheiro</option>
                <option>Cartão</option>
            </select>
        </div>

        <div class="form-field">
            <label for="data_doacao" class="campo-obrigatorio">Data da Doação</label>
            <input type="date" id="data_doacao" name="data_doacao" required>
        </div>

        <div class="form-field full">
            <label for="descricao">Descrição da Doação</label>
            <input type="text" id="descricao" name="descricao" placeholder="Exemplo: Contribuição para tratamento veterinário" maxlength="255">
        </div>

    </div>
    <div class="form-field campo-comprovantes">
        <label class="campo-obrigatorio">Comprovantes</label>
        <input type="file" id="seletorComprovante" accept=".pdf,.jpg,.jpeg,.png" multiple hidden>
        <input type="file" id="doc" name="docs[]" multiple hidden>
        <button type="button" id="btnAdicionarComprovante" class="btn-adicionar-comprovante">
            <i class="bi bi-paperclip"></i>
            Adicionar comprovante
        </button>
        <span class="dica-comprovante">PDF, JPG ou PNG, até 5MB cada.</span>
    </div>

    <div class="table-responsive tabela-comprovantes" id="tabelaComprovantes" hidden>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Arquivo</th>
                    <th>Ação</th>
                </tr>
            </thead>
            <tbody id="listaComprovantes"></tbody>
        </table>
    </div>
    <div class="form-section endereco-doador-doacao" id="enderecoDoadorDoacao" hidden>
        <h2>Endereço do doador</h2>
        <p>Obrigatório para doações a partir de R$ 1.000,00.</p>
        <div class="form-grid-3">
            <div class="form-field">
                <label for="doacao_cep" class="campo-obrigatorio">CEP</label>
                <input type="text" id="doacao_cep" name="endereco_cep" placeholder="99999-999">
            </div>
            <div class="form-field">
                <label for="doacao_logradouro" class="campo-obrigatorio">Logradouro</label>
                <input type="text" id="doacao_logradouro" name="endereco_logradouro" maxlength="150">
            </div>
            <div class="form-field">
                <label for="doacao_numero" class="campo-obrigatorio">Número</label>
                <input type="text" id="doacao_numero" name="endereco_numero" maxlength="10">
            </div>
            <div class="form-field">
                <label for="doacao_complemento">Complemento</label>
                <input type="text" id="doacao_complemento" name="endereco_complemento" maxlength="150">
            </div>
            <div class="form-field">
                <label for="doacao_bairro" class="campo-obrigatorio">Bairro</label>
                <input type="text" id="doacao_bairro" name="endereco_bairro" maxlength="150">
            </div>
            <div class="form-field">
                <label for="doacao_cidade" class="campo-obrigatorio">Cidade</label>
                <input type="text" id="doacao_cidade" name="endereco_cidade" maxlength="150">
            </div>
            <div class="form-field">
                <label for="doacao_estado" class="campo-obrigatorio">Estado</label>
                <input type="text" id="doacao_estado" name="endereco_estado" maxlength="50">
            </div>
        </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" onclick="confirmarCancelar()">Cancelar</button>
      <button type="submit" id="salvar" name="salvar" class="btn-primary">Salvar</button>
    </div>
  </form>
</section>


<div id="modalVisualizarComprovante" class="modal oculta">
    <div class="modal-content modal-grande" id="caixaVisualizarComprovante">
        <div class="modal-header">
            <h2 id="tituloVisualizarComprovante">Comprovante</h2>
            <button type="button" id="btnFecharVisualizarComprovante" class="modal-close">&times;</button>
        </div>
        <div id="conteudoVisualizarComprovante" class="visualizar-comprovante"></div>
    </div>
</div>

<div id="modalTipoDoacao" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="tituloModalTipo">Tipo de Doação</h2>
            <button type="button" id="btnFecharModalTipo" class="modal-close">
                &times;
            </button>
        </div>

        <form id="formCadastroTipoDoacao" data-avisos="na-tela" novalidate>
            <input type="hidden" id="idTipoDoacao" name="id_tipo_doacao" value="">
            <div class="form-field">
                <label for="descricaoCategoria" class="campo-obrigatorio">Descrição</label>
                <input type="text" id="descricaoCategoria" name="descricao" placeholder="Ex.: Alimentos" maxlength="100">
            </div>

            <div class="form-actions">
                <button type="button" id="btnCancelarTipo" class="btn-secondary">Cancelar</button>
                <button type="submit" id="btnSalvarTipo" class="btn-primary">Salvar</button>
            </div>
        </form>

        <div class="table-responsive tabela-comprovantes tabela-tipos" id="tabelaTiposDoacao" hidden>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Tipos cadastrados</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody id="listaTiposDoacao"></tbody>
            </table>
        </div>
    </div>
</div>

<div id="modalNovoDoador" class="modal oculta">
    <div class="modal-content modal-grande">
        <div class="modal-header">
            <h2>Novo doador</h2>
            <button type="button" id="btnFecharModalDoador" class="modal-close">&times;</button>
        </div>
        <?php $formDoadorContexto = 'doacao'; ?>
        <?php require "../components/form-doador.php"; ?>
    </div>
</div>

<div id="modalNovoProjeto" class="modal oculta">
    <div class="modal-content modal-grande">
        <div class="modal-header">
            <h2>Novo projeto</h2>
            <button type="button" id="btnFecharModalProjeto" class="modal-close">&times;</button>
        </div>
        <?php require "../components/form-projeto.php"; ?>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

  <?= loadFooter() ?>
