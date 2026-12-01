<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;
require_once "../../controller/TipoProjeto.php";

$tiposProjeto = (new TipoProjeto())->listarTodos();

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/modal-confirmacao.js",
    "../js/relatorio-projeto.js"
    ];

echo loadHeader("Doações por Projetos - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/modal-detalhes.css">
<link rel="stylesheet" href="../css/relatorio-projeto.css">

        <section class="content-header">
          <div>
            <h1>Doações por Projetos</h1>
            <p>Acompanhe o total arrecadado por projeto e quanto falta para cada meta.</p>
          </div>

          <a href="listagem-projeto.php" class="btn-outline"><i class="bi bi-list-ul"></i> Lista de Projetos</a>
        </section>

        <section class="filter-card">
          <form data-filtro-automatico id="formFiltroRelatorio" action="" method="GET">
            <div class="filter-grid">
              <div class="form-field-list">
                <label for="nome_projeto">Buscar Projeto</label>
                <input type="text" id="nome_projeto" name="nome_projeto" placeholder="Nome do projeto">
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
                <label for="data_de">Doações de</label>
                <input type="date" id="data_de" name="data_de">
              </div>

              <div class="form-field-list">
                <label for="data_ate">Doações até</label>
                <input type="date" id="data_ate" name="data_ate">
              </div>

              <div class="filter-actions">
                <button type="button" id="limparFiltros" class="btn-secondary">
                  <i class="bi bi-x-circle"></i> Limpar
                </button>
              </div>
            </div>
          </form>
        </section>

        <section>
          <div class="grade-cards">
            <div class="card-item">
              <div class="card-dados">
                <p>Total Arrecadado</p>
                <span id="resumoArrecadado">R$ 0,00</span>
              </div>
              <div class="card-icone icone-verde">
                <i class="bi bi-cash-stack"></i>
              </div>
            </div>

            <div class="card-item">
              <div class="card-dados">
                <p>Doações</p>
                <span id="resumoDoacoes">0</span>
              </div>
              <div class="card-icone icone-azul">
                <i class="bi bi-heart"></i>
              </div>
            </div>

            <div class="card-item">
              <div class="card-dados">
                <p>Projetos com Doação</p>
                <span id="resumoProjetos">0</span>
              </div>
              <div class="card-icone icone-amarelo">
                <i class="bi bi-folder-check"></i>
              </div>
            </div>
          </div>
        </section>

        <section class="table-card">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nome do Projeto</th>
                  <th>Tipo</th>
                  <th>Meta</th>
                  <th>Arrecadado</th>
                  <th>% da Meta</th>
                  <th>Doações</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody id="bodyTable" data-paginacao="10">
              </tbody>
            </table>
          </div>
        </section>

<div id="modalDoacoesProjeto" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Doações do projeto</h2>
            <button type="button" id="btnFecharDoacoesProjeto" class="modal-close" aria-label="Fechar">&times;</button>
        </div>

        <div class="detalhes">
            <div class="detalhe principal">
                <span>Projeto</span>
                <div class="principal-linha">
                    <strong id="detNome"></strong>
                    <span id="detStatus" class="badge-status"></span>
                </div>
                <small id="detPeriodo" class="periodo-modal"></small>
            </div>
            <div class="faixa-numeros">
                <div class="detalhe destaque">
                    <span>Arrecadado</span>
                    <strong id="detArrecadado"></strong>
                </div>
                <div id="blocoMeta" class="detalhe">
                    <span>Meta</span>
                    <strong id="detMeta"></strong>
                </div>
                <div class="detalhe">
                    <span>Doações</span>
                    <strong id="detQtd"></strong>
                </div>
            </div>
        </div>

        <div class="tabela-doacoes-projeto">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Doador</th>
                        <th>Tipo</th>
                        <th>Valor</th>
                        <th>Conciliada</th>
                    </tr>
                </thead>
                <tbody id="bodyDoacoesProjeto" data-paginacao="8">
                </tbody>
            </table>
        </div>

        <div class="form-actions">
            <button type="button" id="btnOkDoacoesProjeto" class="btn-primary">Fechar</button>
        </div>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
