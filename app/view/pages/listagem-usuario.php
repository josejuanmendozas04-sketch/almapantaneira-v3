<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/listagem-usuario.js",
    "../js/modal-confirmacao.js"
    ];

echo loadHeader("Listagem Usuários - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/listagem-usuario.css">

        <section class="content-header">
          <div>
            <h1>Lista de Usuários</h1>
            <p>Acompanhe os usuários cadastrados.</p>
          </div>

          <a href="cadastro-usuario.php" class="btn-primary"><i class="bi bi-plus-lg"></i> Novo Usuário</a>
        </section>

        <section class="filter-card">
          <form data-filtro-automatico id="formFiltroUsuario" action="" method="GET">
            <div class="filter-grid">
              <div class="form-field-list">
                <label for="buscar">Buscar</label>
                <input type="text" id="buscar" name="buscar" placeholder="Nome, email ou CPF">
              </div>

              <div class="form-field-list">
                <label for="cargo">Cargo</label>
                <select id="cargo" name="cargo">
                  <option value="">Todos</option>
                  <option value="Presidente">Presidente</option>
                  <option value="Administrador">Administrador</option>
                  <option value="Financeiro">Financeiro</option>
                  <option value="Tesoureiro">Tesoureiro</option>
                </select>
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
                  <th>Nome</th>
                  <th>Email</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>Cargo</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody id="bodyTable" data-paginacao="10">
              </tbody>
            </table>
          </div>
        </section>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
