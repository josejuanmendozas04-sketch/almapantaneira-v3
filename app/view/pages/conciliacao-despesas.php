<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/filtro-automatico.js",
    "../js/paginacao.js",
    "../js/conciliacao-despesa.js",
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js"
    ];

echo loadHeader("Conciliação de Despesas - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/paginacao.css">
<link rel="stylesheet" href="../css/conciliacao-contas.css">
<link rel="stylesheet" href="../css/conciliacao-despesa.css">

        <section class="content-header">
          <div>
            <h1>Conciliação de Despesas</h1>
            <p>Confirme o pagamento das despesas cadastradas</p>
          </div>
          <a href="listagem-despesa.php" class="btn-outline">
            <i class="bi bi-list-ul"></i> Lista de Despesas
          </a>
        </section>

        <section>
          <div class="grade-cards">
            <div class="card-item card-pendente">
              <div class="card-dados">
                <p>A Pagar</p>
                <span id="resumoAPagarQtd">0</span>
                <small id="resumoAPagarValor" class="card-variacao">R$ 0,00</small>
              </div>
              <div class="card-icone icone-amarelo">
                <i class="bi bi-hourglass-split"></i>
              </div>
            </div>

            <div class="card-item card-despesas">
              <div class="card-dados">
                <p>Vencidas</p>
                <span id="resumoVencidasQtd">0</span>
                <small id="resumoVencidasValor" class="card-variacao">R$ 0,00</small>
              </div>
              <div class="card-icone icone-vermelho">
                <i class="bi bi-exclamation-triangle"></i>
              </div>
            </div>

            <div class="card-item card-doacoes">
              <div class="card-dados">
                <p>Vencem em 7 dias</p>
                <span id="resumoProximasQtd">0</span>
                <small id="resumoProximasValor" class="card-variacao">R$ 0,00</small>
              </div>
              <div class="card-icone icone-azul">
                <i class="bi bi-calendar-event"></i>
              </div>
            </div>

            <div class="card-item card-recebido">
              <div class="card-dados">
                <p>Pagas</p>
                <span id="resumoPagasQtd">0</span>
                <small id="resumoPagasValor" class="card-variacao">R$ 0,00</small>
              </div>
              <div class="card-icone icone-verde">
                <i class="bi bi-check2-circle"></i>
              </div>
            </div>
          </div>
        </section>

        <section class="filter-card">
          <form data-filtro-automatico id="formFiltroConciliacaoDespesa" action="" method="GET" data-avisos="na-tela" novalidate>
            <div class="filter-grid">

              <div class="form-field-list">
                <label for="buscar">Buscar</label>
                <input type="text" id="buscar" name="buscar" placeholder="Despesa ou fornecedor">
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
                  <option value="a_pagar" selected>A pagar</option>
                  <option value="vencida">Vencidas</option>
                  <option value="paga">Pagas</option>
                  <option value="">Todas</option>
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
                  <th>Vencimento</th>
                  <th>Despesa</th>
                  <th>Categoria</th>
                  <th>Projeto</th>
                  <th>Forma de Pagamento</th>
                  <th>Valor</th>
                  <th>Comprovantes</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody id="bodyTable" data-paginacao="10">
              </tbody>
            </table>
          </div>
        </section>

<div id="modalConciliacao" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2 id="tituloModal">Confirmar Pagamento</h2>
            <button type="button" id="btnFecharModalConciliacao" class="modal-close" aria-label="Fechar">
                &times;
            </button>
        </div>

        <div class="conciliacao-detalhes">
            <div class="detalhe">
                <span>Despesa</span>
                <strong id="detNome"></strong>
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
                <span>Projeto</span>
                <strong id="detProjeto"></strong>
            </div>
            <div class="detalhe">
                <span>Vencimento</span>
                <strong id="detVencimento"></strong>
            </div>
            <div class="detalhe">
                <span>Forma de Pagamento</span>
                <strong id="detForma"></strong>
            </div>
            <div class="detalhe full">
                <span>Descrição</span>
                <strong id="detDescricao"></strong>
            </div>
            <div class="detalhe full">
                <span>Comprovantes</span>
                <div id="detComprovantes" class="lista-comprovantes-conciliacao"></div>
            </div>
        </div>

        <div class="conciliacao-valor">
            <span>Valor da Despesa</span>
            <strong id="detValor"></strong>
        </div>

        <div id="avisoVencida" class="aviso-conciliacao aviso-erro oculta">
            <i class="bi bi-exclamation-octagon-fill"></i>
            <p id="textoVencida"></p>
        </div>

        <form id="formPagamento" class="pagamento-campos" data-avisos="na-tela" novalidate>
            <div class="form-field">
                <label for="data_pagamento" class="campo-obrigatorio">Data do Pagamento</label>
                <input type="date" id="data_pagamento" name="data_pagamento">
            </div>

            <div class="form-field">
                <label for="valor_pago" class="campo-obrigatorio">Valor Pago (R$)</label>
                <input type="number" id="valor_pago" name="valor_pago" step="0.01" min="0.01">
            </div>
        </form>

        <div id="avisoDiferenca" class="aviso-conciliacao aviso-alerta oculta">
            <i class="bi bi-info-circle-fill"></i>
            <p id="textoDiferenca"></p>
        </div>

        <div id="avisoSemComprovante" class="aviso-conciliacao aviso-alerta oculta">
            <i class="bi bi-exclamation-triangle-fill"></i>
            <p>Esta despesa não possui comprovante anexado. Confira no extrato antes de confirmar.</p>
        </div>

        <div id="infoPaga" class="aviso-conciliacao aviso-sucesso oculta">
            <i class="bi bi-check-circle-fill"></i>
            <p id="textoPaga"></p>
        </div>

        <div class="form-actions">
            <button type="button" id="btnCancelarConciliacao" class="btn-secondary">Cancelar</button>
            <button type="button" id="btnDesfazerPagamento" class="btn-outline oculta">
                <i class="bi bi-arrow-counterclockwise"></i> Desfazer Pagamento
            </button>
            <button type="button" id="btnConfirmarPagamento" class="btn-primary">
                <i class="bi bi-check-lg"></i> Confirmar Pagamento
            </button>
        </div>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
