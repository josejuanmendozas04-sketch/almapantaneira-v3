<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;
require_once "../../controller/TipoProjeto.php";

$tiposProjeto = (new TipoProjeto())->listarTodos();

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/modal-confirmacao.js",
    "../js/listagem-projeto.js"
    ];

echo loadHeader("Listagem Projetos - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/modal-detalhes.css">
<link rel="stylesheet" href="../css/listagem-projeto.css">

        <section class="content-header">
          <div>
            <h1>Listagem de Projetos</h1>
            <p>Acompanhe os projetos cadastrados, seus responsáveis e valores.</p>
          </div>

          <a href="cadastro-projeto.php" class="btn-primary"><i class="bi bi-plus-lg"></i> Novo Projeto</a>
        </section>

        <section class="filter-card">
          <form data-filtro-automatico id="formFiltroProjeto" action="" method="GET">
            <div class="filter-grid">
              <div class="form-field-list">
                <label for="nome_projeto">Buscar Projeto</label>
                <input type="text" id="nome_projeto" name="nome_projeto" placeholder="Nome do projeto">
              </div>

              <div class="form-field-list">
                <label for="data_inicio">Data de início</label>
                <input type="date" id="data_inicio" name="data_inicio">
              </div>

              <div class="form-field-list">
                <label for="tipo_projeto">Tipo do Projeto</label>
                <select id="tipo_projeto" name="tipo_projeto">
                  <option value="">Todos</option>
                  <?php foreach ($tiposProjeto as $tipoProjeto): ?>
                    <option value="<?= htmlspecialchars($tipoProjeto['descricao']) ?>"><?= htmlspecialchars($tipoProjeto['descricao']) ?></option>
                  <?php endforeach; ?>
                </select>
              </div>

              <div class="form-field-list">
                <label for="status">Status do Projeto</label>
                <select id="status" name="status">
                  <option value="">Todos</option>
                  <option value="1">Ativos</option>
                  <option value="0">Inativos</option>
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
                  <th>Nome do Projeto</th>
                  <th>Tipo</th>
                  <th>Início</th>
                  <th>Responsável</th>
                  <th>Local</th>
                  <th>Valor</th>
                  <th>Andamento</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody id="bodyTable" data-paginacao="10">
              </tbody>
            </table>
          </div>
        </section>

<div id="modalVisualizarProjeto" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Detalhes do projeto</h2>
            <button type="button" id="btnFecharVisualizarProjeto" class="modal-close" aria-label="Fechar">&times;</button>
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
                <span>Tipo</span>
                <strong id="detTipo"></strong>
            </div>
            <div class="detalhe">
                <span>Responsável</span>
                <strong id="detResponsavel"></strong>
            </div>
            <div class="detalhe">
                <span>Local</span>
                <strong id="detLocal"></strong>
            </div>
            <div class="detalhe">
                <span>Início</span>
                <strong id="detInicio"></strong>
            </div>
            <div class="detalhe">
                <span>Término</span>
                <strong id="detTermino"></strong>
            </div>
            <div class="detalhe destaque">
                <span>Valor do projeto</span>
                <strong id="detValor"></strong>
            </div>
            <div class="detalhe">
                <span>Andamento</span>
                <strong id="detAndamento"></strong>
            </div>
            <div class="detalhe full">
                <span>Descrição</span>
                <strong id="detDescricao"></strong>
            </div>
        </div>

        <div class="form-actions">
            <a id="detEditar" href="#" class="btn-secondary">Editar</a>
            <button type="button" id="btnOkVisualizarProjeto" class="btn-primary">Fechar</button>
        </div>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
