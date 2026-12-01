<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php";
require_once "../../controller/Relatorio.php";

$objRelatorio = new Relatorio();
[$inicioPadrao, $fimPadrao] = $objRelatorio->intervalo('', '');
$projetos = $objRelatorio->listarProjetos();
$doadores = $objRelatorio->listarDoadores();
$fornecedores = $objRelatorio->listarFornecedores();

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/modal-confirmacao.js",
    "../js/relatorio-financeiro.js"
    ];

echo loadHeader("Relatórios Financeiros - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/modal-detalhes.css">
<link rel="stylesheet" href="../css/relatorio-financeiro.css">

        <section class="content-header">
          <div>
            <h1>Relatórios Financeiros</h1>
            <p>Entradas (doações conciliadas) e saídas (despesas pagas) no período escolhido.</p>
          </div>

          <div class="acoes-cabecalho">
            <a href="relatorio-projeto.php" class="btn-outline"><i class="bi bi-folder-check"></i> Doações por Projetos</a>
            <button type="button" id="btnImprimir" class="btn-primary"><i class="bi bi-printer"></i> Imprimir</button>
          </div>
        </section>

        <section class="filter-card">
          <form data-filtro-automatico id="formFiltroRelatorioFinanceiro" action="" method="GET">
            <div class="filter-grid">
              <div class="form-field-list">
                <label for="tipo_relatorio">Relatório</label>
                <select id="tipo_relatorio" name="relatorio">
                  <option value="periodo">Por período</option>
                  <option value="projeto">Por projeto</option>
                  <option value="doador">Por doador</option>
                  <option value="fornecedor">Por fornecedor</option>
                </select>
              </div>

              <div class="form-field-list">
                <label for="data_de">Data de</label>
                <input type="date" id="data_de" name="data_de" value="<?= htmlspecialchars($inicioPadrao) ?>" data-padrao="<?= htmlspecialchars($inicioPadrao) ?>">
              </div>

              <div class="form-field-list">
                <label for="data_ate">Data até</label>
                <input type="date" id="data_ate" name="data_ate" value="<?= htmlspecialchars($fimPadrao) ?>" data-padrao="<?= htmlspecialchars($fimPadrao) ?>">
              </div>

              <div class="form-field-list filtro-entidade" data-relatorio="projeto" hidden>
                <label for="id_projeto">Projeto</label>
                <select id="id_projeto" name="id_projeto">
                  <option value="">Todos</option>
                  <?php foreach ($projetos as $projeto): ?>
                    <option value="<?= (int) $projeto['id_projeto'] ?>"><?= htmlspecialchars($projeto['nome']) ?></option>
                  <?php endforeach; ?>
                </select>
              </div>

              <div class="form-field-list filtro-entidade" data-relatorio="doador" hidden>
                <label for="id_doador">Doador</label>
                <select id="id_doador" name="id_doador">
                  <option value="">Todos</option>
                  <?php foreach ($doadores as $doador): ?>
                    <option value="<?= (int) $doador['id_doador'] ?>"><?= htmlspecialchars($doador['nome']) ?></option>
                  <?php endforeach; ?>
                </select>
              </div>

              <div class="form-field-list filtro-entidade" data-relatorio="fornecedor" hidden>
                <label for="id_fornecedor">Fornecedor</label>
                <select id="id_fornecedor" name="id_fornecedor">
                  <option value="">Todos</option>
                  <?php foreach ($fornecedores as $fornecedor): ?>
                    <option value="<?= (int) $fornecedor['id_fornecedor'] ?>"><?= htmlspecialchars($fornecedor['nome']) ?></option>
                  <?php endforeach; ?>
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

        <p id="tituloImpressao" class="titulo-impressao"></p>

        <section>
          <div class="grade-cards">
            <div class="card-item">
              <div class="card-dados">
                <p id="card1Titulo">Entradas</p>
                <span id="card1Valor">R$ 0,00</span>
              </div>
              <div class="card-icone icone-verde">
                <i class="bi bi-arrow-down-circle"></i>
              </div>
            </div>

            <div class="card-item">
              <div class="card-dados">
                <p id="card2Titulo">Saídas</p>
                <span id="card2Valor">R$ 0,00</span>
              </div>
              <div class="card-icone icone-vermelho">
                <i class="bi bi-arrow-up-circle"></i>
              </div>
            </div>

            <div class="card-item">
              <div class="card-dados">
                <p id="card3Titulo">Saldo</p>
                <span id="card3Valor">R$ 0,00</span>
              </div>
              <div class="card-icone icone-azul">
                <i class="bi bi-wallet2"></i>
              </div>
            </div>
          </div>
        </section>

        <section class="table-card">
          <div class="table-responsive">
            <table class="data-table">
              <thead id="headTable">
              </thead>
              <tbody id="bodyTable">
              </tbody>
            </table>
          </div>
        </section>

<div id="modalLancamentos" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="tituloLancamentos">Lançamentos</h2>
            <button type="button" id="btnFecharLancamentos" class="modal-close" aria-label="Fechar">&times;</button>
        </div>

        <p id="periodoLancamentos" class="periodo-modal"></p>

        <div class="tabela-lancamentos">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Movimento</th>
                        <th>Descrição</th>
                        <th>Doador / Fornecedor</th>
                        <th>Projeto</th>
                        <th>Valor</th>
                    </tr>
                </thead>
                <tbody id="bodyLancamentos" data-paginacao="8">
                </tbody>
            </table>
        </div>

        <div class="form-actions">
            <button type="button" id="btnOkLancamentos" class="btn-primary">Fechar</button>
        </div>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
