<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/listagem-fornecedor.js",
    "../js/modal-confirmacao.js"
    ];
    
echo loadHeader("Listagem Fornecedores - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/modal-detalhes.css">
<link rel="stylesheet" href="../css/listagem-fornecedor.css">

        <section class="content-header">
          <div>
            <h1>Lista de Fornecedores</h1>
            <p>Acompanhe os fornecedores cadastrados e seus contatos.</p>
          </div>

          <a href="cadastro-fornecedor.php" class="btn-primary"><i class="bi bi-plus-lg"></i> Novo Fornecedor</a>
        </section>

        <section class="filter-card">
          <form data-filtro-automatico id="formFiltroFornecedor" action="" method="GET">
            <div class="filter-grid">
              <div class="form-field-list">
                <label for="buscar">Buscar</label>
                <input type="text" id="buscar" name="buscar" placeholder="Nome, razão social ou CNPJ">
              </div>

              <div class="form-field-list">
                <label for="status">Status</label>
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
                  <th>Nome Fantasia</th>
                  <th>Razão Social</th>
                  <th>CNPJ</th>
                  <th>Contato</th>
                  <th>Telefone</th>
                  <th>Email</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody id="bodyTable" data-paginacao="10">

              </tbody>
            </table>
          </div>
        </section>

<div id="modalVisualizarFornecedor" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Detalhes do fornecedor</h2>
            <button type="button" id="btnFecharVisualizarFornecedor" class="modal-close" aria-label="Fechar">&times;</button>
        </div>

        <div class="detalhes">
            <div class="detalhe principal">
                <span>Nome Fantasia</span>
                <div class="principal-linha">
                    <strong id="detNome"></strong>
                    <span id="detStatus" class="badge-status"></span>
                </div>
            </div>
            <div class="detalhe">
                <span>Razão Social</span>
                <strong id="detRazao"></strong>
            </div>
            <div class="detalhe">
                <span>CNPJ</span>
                <strong id="detCnpj"></strong>
            </div>
            <div class="detalhe">
                <span>Contato</span>
                <strong id="detContato"></strong>
            </div>
            <div class="detalhe">
                <span>Telefone</span>
                <strong id="detTelefone"></strong>
            </div>
            <div class="detalhe full">
                <span>Email</span>
                <strong id="detEmail"></strong>
            </div>
            <div class="detalhe full">
                <span>Endereço</span>
                <strong id="detEndereco"></strong>
            </div>
        </div>

        <div class="form-actions">
            <a id="detEditar" href="#" class="btn-secondary">Editar</a>
            <button type="button" id="btnOkVisualizarFornecedor" class="btn-primary">Fechar</button>
        </div>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
