<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

require_once "../../controller/Projeto.php";
require_once "../../controller/TipoDoacao.php";

$objProjeto = new Projeto();
$listaProjetos = $objProjeto->listarTodos();

$objTipoDoacao = new TipoDoacao();
$listarTipo = $objTipoDoacao->listarTodas();

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/listagem-doacao.js",
    "../js/modal-confirmacao.js"
    ];
    
echo loadHeader("Listagem Doações - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/modal-detalhes.css">
<link rel="stylesheet" href="../css/listagem-doacao.css">

        <section class="content-header">
          <div>
            <h1>Lista de Doações</h1>
            <p>Gerenciar a Lista de Doações</p>
          </div>

          <a href="cadastro-doacao.php" class="btn-primary"><i class="bi bi-plus-lg"></i> Nova Doação
          </a>
        </section>

        <section class="filter-card">
          <form action="" method="GET" data-filtro-automatico>
            <div class="filter-grid">
              
              <div class="form-field-list">
                <label for="buscar">Buscar</label>
                <input type="text" id="buscar" name="buscar" placeholder="Doador ou descrição">
              </div>

              <div class="form-field-list">
                <label for="periodo">Período</label>
                <select id="periodo" name="periodo">
                  <option value="">Todos</option>
                  <option value="30_dias">Últimos 30 dias</option>
                  <option value="6_meses">Últimos 6 meses</option>
                  <option value="este_ano">Este ano</option>
                </select>
              </div>

              <div class="form-field-list">
                <label for="tipo">Tipo de Doação</label>
                <select id="tipo" name="tipo">
                  <option value="">Todos</option>
                  <?php foreach ($listarTipo as $tipo): ?>
                    <option value="<?= htmlspecialchars($tipo['descricao']) ?>"><?= htmlspecialchars($tipo['descricao']) ?></option>
                  <?php endforeach; ?>
                </select>
              </div>

              <div class="form-field-list">
                <label for="projeto">Projeto Destinado</label>
                <select id="projeto" name="projeto">
                  <option value="">Todos</option>
                  <option value="sem_projeto">Sem projeto</option>
                  <?php foreach ($listaProjetos as $projeto): ?>
                    <option value="<?= (int)$projeto['id_projeto'] ?>"><?= htmlspecialchars($projeto['nome']) ?></option>
                  <?php endforeach; ?>
                </select>
              </div>

              <div class="form-field-list">
                <label for="status">Status</label>
                <select id="status" name="status">
                  <option value="">Todos</option>
                  <option value="1">Ativa</option>
                  <option value="0">Inativa</option>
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
                  <th>Doador</th>
                  <th>Tipo</th>
                  <th>Data do Recebimento</th>
                  <th>Projeto Destinado</th>
                  <th>Valor / Qtd</th>
                  <!-- <th>Status</th> -->
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody id="bodyTable" data-paginacao="10">
              </tbody>
            </table>
          </div>
        </section>

<div id="modalVisualizarDoacao" class="modal oculta">
  <div class="modal-content">
    <div class="modal-header">
      <h2>Detalhes da doação</h2>
      <button type="button" id="btnFecharVisualizarDoacao" class="modal-close" aria-label="Fechar">&times;</button>
    </div>

    <div class="detalhes">
      <div class="detalhe principal">
        <span>Doador</span>
        <strong id="detDoador"></strong>
      </div>
      <div class="detalhe">
        <span>Tipo</span>
        <strong id="detTipo"></strong>
      </div>
      <div class="detalhe">
        <span>Data do Recebimento</span>
        <strong id="detData"></strong>
      </div>
      <div class="detalhe destaque">
        <span>Valor / Qtd</span>
        <strong id="detValor"></strong>
      </div>
      <div class="detalhe">
        <span>Forma de Recibo</span>
        <strong id="detForma"></strong>
      </div>
      <div class="detalhe full">
        <span>Projeto Destinado</span>
        <strong id="detProjeto"></strong>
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
      <button type="button" id="btnOkVisualizarDoacao" class="btn-primary">Fechar</button>
    </div>
  </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
