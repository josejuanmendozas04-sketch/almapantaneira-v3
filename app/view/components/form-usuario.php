<form id="formUsuario" action="#" method="POST" data-avisos="na-tela" novalidate>
    <div class="form-grid-3">
        <div class="form-field">
            <label for="nome" class="campo-obrigatorio">Nome completo</label>
            <input type="text" id="nome" name="nome" placeholder="Nome completo" maxlength="100">
        </div>
        <div class="form-field">
            <label for="cpf_cnpj" class="campo-obrigatorio">CPF</label>
            <input type="text" id="cpf_cnpj" name="cpf" placeholder="000.000.000-00" data-documento="cpf">
        </div>
        <div class="form-field">
            <label for="telefone" class="campo-obrigatorio">Telefone</label>
            <input type="text" id="telefone" name="telefone" placeholder="(67) 99999-9999">
        </div>
        <div class="form-field">
            <label for="email" class="campo-obrigatorio">Email</label>
            <input type="email" id="email" name="email" placeholder="email@exemplo.com" maxlength="100">
        </div>
        <div class="form-field">
            <label for="tipo" class="campo-obrigatorio">Cargo</label>
            <select id="tipo" name="tipo">
                <option value="">Selecione o cargo</option>
                <option value="Presidente">Presidente</option>
                <option value="Administrador">Administrador</option>
                <option value="Financeiro">Financeiro</option>
                <option value="Tesoureiro">Tesoureiro</option>
            </select>
        </div>
    </div>

    <div class="form-actions">
        <button type="button" id="btnCancelarUsuario" class="btn-secondary">Cancelar</button>
        <button type="submit" class="btn-primary">Salvar</button>
    </div>
</form>
