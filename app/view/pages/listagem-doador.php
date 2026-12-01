<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/listagem-doador.js"
    ];
    
echo loadHeader("Listagem Doadores - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/modal-detalhes.css">
<link rel="stylesheet" href="../css/listagem-doador.css">

        <section class="content-header">
          <div>
            <h1>Lista de Doadores</h1>
            <p>Gerenciar a Lista de Doadores</p>
          </div>

          <a href="cadastro-doador.php" class="btn-primary"><i class="bi bi-plus-lg"></i> Novo Doador</a>
        </section>

        <section class="filter-card">
          <form action="" method="GET" data-filtro-automatico> 
            <div class="filter-grid">
              <div class="form-field-list">
                <label for="nome">Buscar Doador</label>
                <input type="text" id="nome" name="nome" placeholder="Nome Doador">
              </div>

              <div class="form-field-list">
                <label for="cpf_cnpj">Buscar CPF/CNPJ</label>
                <input type="text" id="cpf_cnpj" name="cpf_cnpj" placeholder="CPF ou CNPJ" maxlength="18">
              </div>

              <div class="form-field-list">
                <label for="tipo">Tipo</label>
                <select id="tipo" name="tipo">
                  <option value="">Todos</option>
                  <option value="Pessoa Física">Pessoa Física</option>
                  <option value="Pessoa Jurídica">Pessoa Jurídica</option>
                </select>
              </div>

              <div class="form-field-list">
                <label for="status_doador">Status</label>
                <select id="status_doador" name="status_doador">
                  <option value="">Todos</option>
                  <option value="1">Ativo</option>
                  <option value="0">Inativo</option>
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
                  <th>Tipo</th>
                  <th>CPF/CNPJ</th>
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

<div id="modalConfirmacao" class="modal oculta">
  <div class="modal-content">
    <div class="modal-header">
      <h2 id="modalConfirmacaoTitulo">Confirmação</h2>
      <button type="button" id="btnFecharModalConfirmacao" class="modal-close">&times;</button>
    </div>
    <p id="modalConfirmacaoTexto"></p>
    <div class="form-actions">
      <button type="button" id="btnModalCancelar" class="btn-secondary">Não</button>
      <button type="button" id="btnModalConfirmar" class="btn-primary">Sim</button>
    </div>
  </div>
</div>

<div id="modalVisualizarDoador" class="modal oculta">
  <div class="modal-content">
    <div class="modal-header">
      <h2>Detalhes do doador</h2>
      <button type="button" id="btnFecharVisualizarDoador" class="modal-close" aria-label="Fechar">&times;</button>
    </div>

    <div class="detalhes">
      <div class="detalhe principal">
        <span id="detNomeRotulo">Nome</span>
        <div class="principal-linha">
          <strong id="detNome"></strong>
          <span id="detStatus" class="badge-status"></span>
        </div>
      </div>
      <div class="detalhe" id="detRazaoBloco">
        <span>Razão Social</span>
        <strong id="detRazao"></strong>
      </div>
      <div class="detalhe">
        <span>Tipo</span>
        <strong id="detTipo"></strong>
      </div>
      <div class="detalhe">
        <span id="detDocumentoRotulo">CPF</span>
        <strong id="detDocumento"></strong>
      </div>
      <div class="detalhe" id="detContatoBloco">
        <span>Contato</span>
        <strong id="detContato"></strong>
      </div>
      <div class="detalhe">
        <span>Telefone</span>
        <strong id="detTelefone"></strong>
      </div>
      <div class="detalhe">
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
      <button type="button" id="btnOkVisualizarDoador" class="btn-primary">Fechar</button>
    </div>
  </div>
</div>

<?= loadFooter() ?>
