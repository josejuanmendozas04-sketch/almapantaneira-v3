<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

$scriptsPagina = [
    "../js/editar-doador.js",
    "../js/mascara-endereco.js",
    "../js/mascara-validacao.js",
    "../js/consulta-cnpj.js"
];
    
echo loadHeader("Edição Doador - Alma Pantaneira", $scriptsPagina); ?>

<section class="content-header">
  <div>
    <h1> Editar Doador </h1>
    <p> Gerenciar cadastro de Doador </p>
  </div>
  <a href="listagem-doador.php" class="btn-outline" onclick="confirmarVoltar(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">
  <div class="form-title">
    <h2>Editar Doador</h2>
  </div>
    
  <form id="formEdicaoDoador" data-avisos="na-tela" novalidate>
    <input type="hidden" id="id_doador" name="id_doador">
    <input type="hidden" id="id_endereco" name="id_endereco">
    <input type="hidden" id="tipo" name="tipo">

    <div class="selected-type-badge">
      <span><i id="badge-icon" class="bi bi-person-check-fill"></i>Tipo de doador: <strong id="badge-texto"></strong></span>
    </div>

    <div class="form-section">
      <div class="form-grid-3">

        <!-- Documento (CPF ou CNPJ) -->
        <div class="form-field">
          <label for="cpf_cnpj" id="label-doc">CPF/CNPJ</label>
          <input type="text" id="cpf_cnpj" name="cpf_cnpj" placeholder="999.999.999-99">
        </div>

        <!-- CAMPO EXCLUSIVO PF -->
        <div class="form-field campo-pf">
          <label for="nome">Nome Completo <span style="color: red;">*</span></label>
          <input type="text" id="nome" name="nome" placeholder="Nome completo" maxlength="100">
        </div>

        <!-- CAMPOS EXCLUSIVOS PJ -->
        <div class="form-field campo-pj" style="display: none;">
          <label for="razao_social">Razão Social <span style="color: red;">*</span></label>
          <input type="text" id="razao_social" name="razao_social" placeholder="Razão Social" maxlength="150">
        </div>

        <div class="form-field campo-pj" style="display: none;">
          <label for="nome_fantasia">Nome Fantasia <span style="color: red;">*</span></label>
          <input type="text" id="nome_fantasia" name="nome_fantasia" placeholder="Nome Fantasia" maxlength="100">
        </div>

        <div class="form-field campo-pj" style="display: none;">
          <label for="contato_empresa">Pessoa de Contato na Empresa <span style="color: red;">*</span></label>
          <input type="text" id="contato_empresa" name="contato_empresa" placeholder="Ex: Maria do Financeiro" maxlength="150">
        </div>

        <!-- CAMPOS COMUNS -->
        <div class="form-field">
          <label for="telefone">Telefone <span style="color: red;">*</span></label>
          <input type="text" id="telefone" name="telefone" placeholder="(99) 99999-9999">
        </div>

        <div class="form-field">
          <label for="email">Email <span style="color: red;">*</span></label>
          <input type="email" id="email" name="email" placeholder="usuario@usuario.com" maxlength="100">
        </div>

      </div>
    </div>

    <!-- Seção do Endereço -->
    <div class="form-section">
      <h2>Endereço</h2>
      
      <div class="form-flex" style="margin-bottom: 24px;">
        <div class="form-field small">
          <label for="cep">CEP <span style="color: red;">*</span></label>
          <input type="text" id="cep" name="cep" placeholder="99999-999">
        </div>
        <div class="form-field" style="flex: 2 1 300px;">
          <label for="logradouro">Rua <span style="color: red;">*</span></label>
          <input type="text" id="logradouro" name="logradouro" placeholder="Rua">
        </div>
        <div class="form-field small">
          <label for="numero">Número <span style="color: red;">*</span></label>
          <input type="text" id="numero" name="numero" placeholder="Nº" maxlength="10">
          <label class="check-sem-numero"><input type="checkbox" id="sem_numero"> Sem número</label>
        </div>
        <div class="form-field" style="flex: 2 1 250px;">
          <label for="complemento">Complemento</label>
          <input type="text" id="complemento" name="complemento" placeholder="Complemento">
        </div>
      </div>

      <div class="form-grid-3">
        <div class="form-field">
          <label for="bairro">Bairro <span style="color: red;">*</span></label>
          <input type="text" id="bairro" name="bairro" placeholder="Bairro">
        </div>
        <div class="form-field">
          <label for="cidade">Cidade <span style="color: red;">*</span></label>
          <input type="text" id="cidade" name="cidade" placeholder="Cidade">
        </div>
        <div class="form-field">
          <label for="estado">Estado <span style="color: red;">*</span></label>
          <input type="text" id="estado" name="estado" placeholder="Mato Grosso do Sul">
        </div>
      </div>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" onclick="confirmarCancelar()">Cancelar</button>
      <button type="submit" class="btn-primary">Salvar</button>
    </div>
  </form>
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

<?= loadFooter() ?>