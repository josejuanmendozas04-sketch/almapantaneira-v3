<form id="formCadastroFornecedor" action="#" method="POST" data-avisos="na-tela" novalidate>
    <div class="form-section">
        <div class="form-grid-3">
            <div class="form-field">
                <label for="nome_fornecedor" class="campo-obrigatorio">Nome Fantasia</label>
                <input type="text" id="nome_fornecedor" name="nome" placeholder="Nome fantasia da empresa" maxlength="150">
            </div>
            <div class="form-field">
                <label for="razao_social" class="campo-obrigatorio">Razão Social</label>
                <input type="text" id="razao_social" name="razao_social" placeholder="Razão social da empresa" maxlength="150">
            </div>
            <div class="form-field">
                <label for="cpf_cnpj" class="campo-obrigatorio">CNPJ</label>
                <input type="text" id="cpf_cnpj" name="cpf_cnpj" placeholder="00.000.000/0001-00" data-documento="cnpj">
            </div>
            <div class="form-field">
                <label for="telefone" class="campo-obrigatorio">Telefone</label>
                <input type="text" id="telefone" name="telefone" placeholder="(99) 99999-9999">
            </div>
            <div class="form-field">
                <label for="email" class="campo-obrigatorio">Email</label>
                <input type="email" id="email" name="email" placeholder="contato@empresa.com" maxlength="150">
            </div>
            <div class="form-field">
                <label for="contato_fornecedor" class="campo-obrigatorio">Contato</label>
                <input type="text" id="contato_fornecedor" name="contato" placeholder="Pessoa de contato na empresa" maxlength="100">
            </div>
        </div>
    </div>

    <div class="form-section">
        <h2 class="section-centered-clean">Endereço</h2>

        <div class="form-flex" style="margin-bottom: 24px;">
            <div class="form-field small">
                <label for="cep" class="campo-obrigatorio">CEP</label>
                <input type="text" id="cep" name="cep" placeholder="79999-999">
            </div>
            <div class="form-field" style="flex: 2 1 300px;">
                <label for="logradouro" class="campo-obrigatorio">Logradouro</label>
                <input type="text" id="logradouro" name="logradouro" placeholder="Av. Mato Grosso" maxlength="150">
            </div>
            <div class="form-field small">
                <label for="numero" class="campo-obrigatorio">Número</label>
                <input type="text" id="numero" name="numero" placeholder="Nº" maxlength="10">
                <label class="check-sem-numero"><input type="checkbox" id="sem_numero"> Sem número</label>
            </div>
            <div class="form-field" style="flex: 2 1 250px;">
                <label for="complemento">Complemento</label>
                <input type="text" id="complemento" name="complemento" placeholder="Quadra, Lote" maxlength="150">
            </div>
        </div>

        <div class="form-grid-3">
            <div class="form-field">
                <label for="bairro" class="campo-obrigatorio">Bairro</label>
                <input type="text" id="bairro" name="bairro" placeholder="Santa Fé" maxlength="150">
            </div>
            <div class="form-field">
                <label for="cidade" class="campo-obrigatorio">Cidade</label>
                <input type="text" id="cidade" name="cidade" placeholder="Campo Grande" maxlength="150">
            </div>
            <div class="form-field">
                <label for="estado" class="campo-obrigatorio">Estado</label>
                <input type="text" id="estado" name="estado" placeholder="Mato Grosso do Sul" maxlength="50">
            </div>
        </div>
    </div>

    <div class="form-actions">
        <button type="button" id="btnCancelarFornecedor" class="btn-secondary">Cancelar</button>
        <button type="submit" class="btn-primary">Salvar</button>
    </div>
</form>
