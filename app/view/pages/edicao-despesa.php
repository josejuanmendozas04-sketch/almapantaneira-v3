<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/editar-despesa.js",
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js",
    "../js/upload-comprovantes-doacao.js",
    "../js/modal-categoria-despesa.js",
    "../js/form-projeto.js",
    "../js/mascara-endereco.js",
    "../js/form-fornecedor.js",
    "../js/modal-tipo-projeto.js"
];

require_once "../../controller/CategoriaDespesa.php";

$objCategoriaDespesa = new CategoriaDespesa();
$listarCategoria = $objCategoriaDespesa->listarTodas();

echo loadHeader("Edição Despesa - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/cadastro-doacao.css">
<link rel="stylesheet" href="../css/cadastro-despesa.css">

<section class="content-header">
  <div>
    <h1> Editar Despesa </h1>
    <p> Gerenciar cadastro de Despesa </p>
  </div>
  <a href="listagem-despesa.php" class="btn-outline" onclick="confirmarSair(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">
  <div class="form-title">
    <h2>Editar Despesa</h2>
  </div>

  <form id="formEdicaoDespesa" enctype="multipart/form-data" data-avisos="na-tela" novalidate>
    <input type="hidden" id="id_despesa" name="id_despesa">

    <div class="form-section">
      <div class="form-grid-3">

        <div class="form-field">
          <label for="nome" class="campo-obrigatorio">Nome da Despesa</label>
          <input type="text" id="nome" name="nome" placeholder="Digite um nome claro e objetivo" maxlength="100">
        </div>

        <div class="form-field" style="position: relative;">
          <div class="label-with-button">
            <label for="fornecedor" class="campo-obrigatorio">Fornecedor</label>
            <button type="button" id="btnNovoFornecedor" class="btn-add" title="Cadastrar Fornecedor" aria-label="Cadastrar Fornecedor">
              <i class="bi bi-plus-lg"></i>
            </button>
          </div>
          <input type="text" id="fornecedor" autocomplete="off" placeholder="Digite o nome do fornecedor">
          <input type="hidden" id="id_fornecedor" name="id_fornecedor">
          <div id="sugestoes_fornecedores"></div>
        </div>

        <div class="form-field" style="position: relative;">
          <div class="label-with-button">
            <label for="projeto">Projeto</label>
            <button type="button" id="btnNovoProjeto" class="btn-add" title="Cadastrar Projeto" aria-label="Cadastrar Projeto">
              <i class="bi bi-plus-lg"></i>
            </button>
          </div>
          <input type="text" id="projeto" autocomplete="off" placeholder="Digite o nome do projeto">
          <input type="hidden" id="id_projeto" name="id_projeto">
          <div id="sugestoes_projetos"></div>
        </div>

        <div class="form-field">
          <label for="valor" class="campo-obrigatorio">Valor</label>
          <input type="number" id="valor" name="valor" step="0.01" min="0.01" placeholder="0,00">
        </div>

        <div class="form-field">
          <label for="data_vencimento" class="campo-obrigatorio">Data de Vencimento</label>
          <input type="date" id="data_vencimento" name="data_vencimento">
        </div>

        <div class="form-field">
          <label for="forma_pagamento" class="campo-obrigatorio">Forma de Pagamento</label>
          <select id="forma_pagamento" name="forma_pagamento">
            <option value="" disabled hidden>Selecione a opção</option>
            <option>PIX</option>
            <option>Boleto</option>
            <option>Cartão</option>
            <option>Transferência Bancária</option>
            <option>Dinheiro</option>
          </select>
        </div>

        <div class="form-field">
          <div class="label-with-button">
            <label for="id_categoria_despesa" class="campo-obrigatorio">Categoria da Despesa</label>
            <button type="button" id="btnAdicionarCategoria" class="btn-add" title="Adicionar Categoria" aria-label="Adicionar Categoria">
              <i class="bi bi-plus-lg"></i>
            </button>
          </div>
          <select id="id_categoria_despesa" name="id_categoria_despesa">
            <option value="" disabled selected hidden>Selecione a categoria</option>
            <?php foreach ($listarCategoria as $categoria): ?>
              <option value="<?= (int)$categoria['id_categoria_despesa'] ?>"><?= htmlspecialchars($categoria['descricao']) ?></option>
            <?php endforeach; ?>
          </select>
        </div>

        <div class="form-field">
          <label class="campo-obrigatorio">Tipo da Despesa</label>
          <div id="tipo_despesa" class="grupo-radio">
            <label><input type="radio" name="tipo_despesa" value="Fixa"> Fixa</label>
            <label><input type="radio" name="tipo_despesa" value="Variável"> Variável</label>
          </div>
        </div>

      </div>
    </div>

    <div class="form-section">
      <div class="form-flex">
        <div class="form-field full">
          <label for="descricao">Descrição</label>
          <textarea id="descricao" name="descricao" rows="4" placeholder="Descrição da despesa" maxlength="100"></textarea>
        </div>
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

    <div id="comprovantesRemovidos"></div>

    <div class="table-responsive tabela-comprovantes" id="tabelaComprovantesSalvos" hidden>
      <table class="data-table">
        <thead>
          <tr>
            <th>Comprovantes salvos</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody id="listaComprovantesSalvos"></tbody>
      </table>
    </div>

    <div class="table-responsive tabela-comprovantes" id="tabelaComprovantes" hidden>
      <table class="data-table">
        <thead>
          <tr>
            <th>Novos comprovantes</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody id="listaComprovantes"></tbody>
      </table>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" onclick="confirmarSair()">Cancelar</button>
      <button type="submit" id="salvar" class="btn-primary">Salvar</button>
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

<div id="modalCategoriaDespesa" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="tituloModalCategoria">Categoria da Despesa</h2>
            <button type="button" id="btnFecharModalCategoria" class="modal-close">&times;</button>
        </div>

        <form id="formCadastroCategoria" data-avisos="na-tela" novalidate>
            <input type="hidden" id="idCategoriaDespesa" name="id_categoria_despesa" value="">
            <div class="form-field">
                <label for="descricaoCategoria" class="campo-obrigatorio">Descrição</label>
                <input type="text" id="descricaoCategoria" name="descricao" placeholder="Ex.: Manutenção" maxlength="100">
            </div>

            <div class="form-actions">
                <button type="button" id="btnCancelarCategoria" class="btn-secondary">Cancelar</button>
                <button type="submit" id="btnSalvarCategoria" class="btn-primary">Salvar</button>
            </div>
        </form>

        <div class="table-responsive tabela-comprovantes tabela-tipos" id="tabelaCategoriasDespesa" hidden>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Categorias cadastradas</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody id="listaCategoriasDespesa"></tbody>
            </table>
        </div>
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

<div id="modalNovoFornecedor" class="modal oculta">
    <div class="modal-content modal-grande">
        <div class="modal-header">
            <h2>Novo fornecedor</h2>
            <button type="button" id="btnFecharModalFornecedor" class="modal-close">&times;</button>
        </div>
        <?php require "../components/form-fornecedor.php"; ?>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>