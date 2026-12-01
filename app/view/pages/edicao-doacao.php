<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;
 
 require_once "../../controller/Projeto.php";
 require_once "../../controller/TipoDoacao.php";

$objProjeto = new Projeto();
$listaProjetos = $objProjeto->listarTodos();

$objTipoDoacao = new TipoDoacao();
$listarTipo = $objTipoDoacao->listarTodas();

$scriptsPagina = [
    "../js/editar-doacao.js", 
    "../js/upload-comprovantes-doacao.js",
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js"
    ];
    
echo loadHeader("Edição Doação - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/cadastro-doacao.css">

                <section class="content-header">
                    <div>
                        <h1>Doação</h1>
                        <p>Gerenciar Edição de doação</p>
                    </div>
                    <a href="listagem-doacao.php" class="btn-outline" onclick="confirmarSair(event)">
                        <i class="bi bi-arrow-left"></i> Voltar para Lista
                    </a>
                </section>

                <section class="card">
                    <div class="form-title">
                        <h2>Editar Doação</h2>
                    </div>

                    <form id="form_edicao_doacao" action="#" method="POST" enctype="multipart/form-data" data-avisos="na-tela" novalidate>
                        <input type="hidden" id="id_doacao" name="id_doacao">

                        <div class="form-grid-3" style="margin-bottom: 24px;">

                            <div class="form-field">
                                <label for="nome_doador" class="campo-obrigatorio">Doador</label>
                                <input type="text" id="nome_doador" placeholder="Nome do doador" disabled style="background-color: var(--cinza-claro); cursor: not-allowed;">
                            </div>


                            <div class="form-field">
                                <label for="tipo" class="campo-obrigatorio">Tipo de Doação</label>
                                <select id="tipo" name="tipo">
                                    <option value="" disabled selected hidden>Selecione o tipo</option>
                                    <?php foreach ($listarTipo as $tipo): ?>
                                        <option value="<?= htmlspecialchars($tipo['descricao']) ?>"><?= htmlspecialchars($tipo['descricao']) ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>

                            <div class="form-field">
                                <label for="projeto">Projeto Destinado</label>
                                <select id="projeto" name="id_projeto">
                                    <option value="">Sem projeto</option>
                                    <?php foreach ($listaProjetos as $projeto): ?>
                                        <option value="<?= (int)$projeto['id_projeto'] ?>"><?= htmlspecialchars($projeto['nome']) ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>

                            <div class="form-field">
                                <label for="descricao">Descrição da Doação</label>
                                <input type="text" id="descricao" name="descricao" maxlength="255"
                                       placeholder="Contribuição para tratamento veterinário">
                            </div>

                            <div class="form-field">
                                <label for="forma_pagamento" class="campo-obrigatorio">Forma de Recebimento</label>
                                <select id="forma_pagamento" name="forma_pagamento">
                                    <option>Transferência Bancária</option>
                                    <option>PIX</option>
                                    <option>Dinheiro</option>
                                    <option>Cartão</option>
                                </select>
                            </div>

                            <div class="form-field">
                                <label for="data_doacao" class="campo-obrigatorio">Data da Doação</label>
                                <input type="date" id="data_doacao" name="data_doacao">
                            </div>

                        </div>

                        <div class="form-grid-2" style="margin-bottom: 24px;">
                            <div class="form-field">
                                <label for="valor" class="campo-obrigatorio">Valor da Doação</label>
                                <input type="number" step="0.01" min="0.01" id="valor" name="valor">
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

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
