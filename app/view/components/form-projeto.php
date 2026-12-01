<?php
require_once __DIR__ . '/../../controller/TipoProjeto.php';
$tiposProjeto = (new TipoProjeto())->listarTodos();
$tituloFormProjeto = $tituloFormProjeto ?? 'Cadastrar Projeto';
?>
<form id="formCadastroProjeto" action="#" method="POST" data-avisos="na-tela" novalidate>
    <div class="form-title">
        <h2><?= htmlspecialchars($tituloFormProjeto) ?></h2>
    </div>
    
    <div class="form-grid-3" style="margin-bottom: 24px;">
        <div class="form-field">
            <label for="nome_projeto" class="campo-obrigatorio">Nome do Projeto</label>
            <input type="text" id="nome_projeto" name="nome" placeholder="Nome do projeto" required>
        </div>
        
        <div class="form-field">
            <label for="responsavel" class="campo-obrigatorio">Responsável</label>
            <input type="text" id="responsavel" name="responsavel" placeholder="Responsável pelo projeto" required>
        </div>
        
        <div class="form-field">
            <label for="local_projeto" class="campo-obrigatorio">Local</label>
            <input type="text" id="local_projeto" name="local_projeto" placeholder="São Batista" required>
        </div>

        <div class="form-field">
            <div class="label-with-button">
                <label for="tipo_projeto" class="campo-obrigatorio">Tipo do Projeto</label>
                <button type="button" id="btnAdicionarTipoProjeto" class="btn-add" title="Adicionar tipo de projeto" aria-label="Adicionar tipo de projeto">
                    <i class="bi bi-plus-lg"></i>
                </button>
            </div>
            <select id="tipo_projeto" name="tipo_projeto" required>
                <option value="" disabled selected hidden>Selecione uma opção</option>
                <?php foreach ($tiposProjeto as $tipoProjeto): ?>
                    <option value="<?= htmlspecialchars($tipoProjeto['descricao']) ?>"><?= htmlspecialchars($tipoProjeto['descricao']) ?></option>
                <?php endforeach; ?>
            </select>
        </div>

        <div class="form-field">
            <label for="valor_projeto" class="campo-obrigatorio">Valor do projeto</label>
            <input type="number" step="0.01" min="0.01" id="valor_projeto" name="valor_projeto" placeholder="0,00" required>
        </div>
        
        <div class="form-field">
            <label for="data_inicio" class="campo-obrigatorio">Data de início</label>
            <input type="date" id="data_inicio" name="data_inicio" required>
        </div>
        
        <div class="form-field">
            <label for="data_termino" class="campo-obrigatorio">Data de término</label>
            <input type="date" id="data_termino" name="data_termino" required>
        </div>

        <div class="form-field">
            <label for="andamento" class="campo-obrigatorio">Status</label>
            <select id="andamento" name="andamento" required>
                <option value="" disabled selected hidden>Selecione uma opção</option>
                <option>Em planejamento</option>
                <option>Em andamento</option>
                <option>Concluído</option>
            </select>
        </div>
    </div>

    <div class="form-flex">
        <div class="form-field full">
            <label for="descricao_projeto">Descrição</label>
            <textarea id="descricao_projeto" name="descricao" placeholder="Descreva as metas e detalhes do projeto..."></textarea>
        </div>
    </div>
    
    <div class="form-actions">
        <button type="button" id="btnCancelarProjeto" class="btn-secondary">Cancelar</button>
        <button type="submit" class="btn-primary">Salvar</button>   
    </div>          
</form>

<div id="modalTipoProjeto" class="modal oculta">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Tipo de Projeto</h2>
            <button type="button" id="btnFecharModalTipoProjeto" class="modal-close">&times;</button>
        </div>

        <form id="formCadastroTipoProjeto" data-avisos="na-tela" novalidate>
            <div class="form-field">
                <label for="descricaoTipoProjeto" class="campo-obrigatorio">Descrição</label>
                <input type="text" id="descricaoTipoProjeto" name="descricao" placeholder="Ex.: Saúde" maxlength="100">
            </div>

            <div class="form-actions">
                <button type="button" id="btnCancelarTipoProjeto" class="btn-secondary">Cancelar</button>
                <button type="submit" class="btn-primary">Salvar</button>
            </div>
        </form>
    </div>
</div>
