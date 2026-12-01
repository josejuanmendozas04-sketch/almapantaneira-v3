<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/listagem-despesa.js",
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js"
    ];

echo loadHeader("Listagem Despesas - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/modal-detalhes.css">
<link rel="stylesheet" href="../css/listagem-despesa.css">

        <section class="content-header">
          <div>
            <h1>Lista de Despesas</h1>
            <p>Gerenciar a Lista de Despesas</p>
          </div>

          <a href="cadastro-despesa.php" class="btn-primary"><i class="bi bi-plus-lg"></i> Nova Despesa</a>
        </section>

        <section class="filter-card">
          <form data-filtro-automatico id="formFiltroDespesa" action="" method="GET" data-avisos="na-tela" novalidate>
            <div class="filter-grid">
              <div class="form-field-list">
                <label for="nome">Despesa ou fornecedor</label>
                <input type="text" id="nome" name="nome" placeholder="Digite um nome">
              </div>

              <div class="form-field-list">
                <label for="tipo_despesa">Tipo</label>
                <select id="tipo_despesa" name="tipo_despesa">
                  <option value="">Todos</option>
                  <option value="Fixa">Fixa</option>
                  <option value="Variável">Variável</option>
                </select>
              </div>

              <div class="form-field-list">
                <label for="data_inicio">Vencimento de</label>
                <input type="date" id="data_inicio" name="data_inicio">
              </div>

              <div class="form-field-list">
                <label for="data_fim">Vencimento até</label>
                <input type="date" id="data_fim" name="data_fim">
              </div>

              <div class="form-field-list">
                <label for="status">Status</label>
                <select id="status" name="status">
                  <option value="">Todas</option>
                  <option value="1">Ativas</option>
                  <option value="0">Inativas</option>
                </select>
              </div>

              <div class="filter-actions">
                <button type="button" id="limparFiltros" class="btn-secondary">
                  <i class="bi bi-x-circle"></i> Limpar
                </button>
              </div>
            </div>
          </form>
        </section>

        <section class="table-card">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Fornecedor</th>
                  <th>Categoria</th>
                  <th>Tipo</th>
                  <th>Projeto</th>
                  <th>Forma de Pagamento</th>
                  <th>Vencimento</th>
                  <th>Valor</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody id="bodyTable" data-paginacao="10">
              </tbody>
            </table>
          </div>
        </section>

<div id="modalVisualizarDespesa" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Detalhes da despesa</h2>
            <button type="button" id="btnFecharVisualizarDespesa" class="modal-close" aria-label="Fechar">&times;</button>
        </div>

        <div class="detalhes">
            <div class="detalhe principal">
                <span>Nome</span>
                <div class="principal-linha">
                    <strong id="detNome"></strong>
                    <span id="detStatus" class="badge-status"></span>
                </div>
            </div>
            <div class="detalhe">
                <span>Fornecedor</span>
                <strong id="detFornecedor"></strong>
            </div>
            <div class="detalhe">
                <span>Categoria</span>
                <strong id="detCategoria"></strong>
            </div>
            <div class="detalhe">
                <span>Tipo</span>
                <strong id="detTipo"></strong>
            </div>
            <div class="detalhe">
                <span>Projeto</span>
                <strong id="detProjeto"></strong>
            </div>
            <div class="detalhe">
                <span>Forma de Pagamento</span>
                <strong id="detForma"></strong>
            </div>
            <div class="detalhe">
                <span>Vencimento</span>
                <strong id="detVencimento"></strong>
            </div>
            <div class="detalhe">
                <span>Lançamento</span>
                <strong id="detLancamento"></strong>
            </div>
            <div class="detalhe destaque">
                <span>Valor</span>
                <strong id="detValor"></strong>
            </div>
            <div class="detalhe full">
                <span>Descrição</span>
                <strong id="detDescricao"></strong>
            </div>
            <div class="detalhe full">
                <span>Comprovantes</span>
                <div id="detComprovantes" class="lista-comprovantes"></div>
            </div>
        </div>

        <div class="form-actions">
            <a id="detEditar" href="#" class="btn-secondary">Editar</a>
            <button type="button" id="btnOkVisualizarDespesa" class="btn-primary">Fechar</button>
        </div>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>