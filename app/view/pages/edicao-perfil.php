<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js",
    "../js/perfil-comum.js",
    "../js/recorte-foto.js",
    "../js/editar-perfil.js"
];

echo loadHeader("Editar Perfil - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/edicao-perfil.css">

                <section class="content-header">
                    <div>
                        <h1>Editar Perfil</h1>
                        <p>Gerencie suas informações pessoais</p>
                    </div>
                    <a href="perfil.php" class="btn-outline" onclick="sairEdicaoPerfil(event)"><i class="bi bi-arrow-left"></i> Voltar para o Perfil</a>
                </section>

                <section class="card edit-doacao-card">
                    <form id="formEditarPerfil" method="POST" enctype="multipart/form-data" data-avisos="na-tela" novalidate>

                        <div class="edit-card-header">
                            <h2 class="edit-h2"> Dados Pessoais </h2>
                        </div>

                        <div class="avatar-wrapper">
                            <div class="avatar-container">
                                <div class="edit-card-icon">
                                    <i class="bi bi-person-fill" id="iconePerfil"></i>
                                    <img id="fotoPerfil" alt="Foto de Perfil" style="display:none;">
                                </div>

                                <button type="button" class="camera-icon" id="btnTrocarFoto" aria-label="Trocar foto">
                                    <i class="bi bi-camera-fill"></i>
                                </button>

                                <button type="button" class="btn-remover-foto" id="btnRemoverFoto" aria-label="Remover foto" title="Remover foto" hidden>
                                    <i class="bi bi-trash-fill"></i>
                                </button>

                                <input type="file" id="uploadFoto" accept="image/jpeg,image/png" hidden>
                            </div>
                        </div>

                        <div class="edit-form-grid">
                            <div class="form-field">
                                <label for="nome" class="campo-obrigatorio">Nome Completo</label>
                                <input id="nome" name="nome" type="text" class="input-edit" placeholder="Nome Completo" maxlength="100">
                            </div>

                            <div class="form-field">
                                <label for="cpf">CPF</label>
                                <input type="text" class="input-view" id="cpf" readonly>
                            </div>

                            <div class="form-field">
                                <label for="telefone" class="campo-obrigatorio">Telefone</label>
                                <input type="text" class="input-edit" id="telefone" name="telefone" placeholder="(99) 99999-9999">
                            </div>

                            <div class="form-field">
                                <label for="tipo">Cargo</label>
                                <input id="tipo" type="text" class="input-view" readonly>
                            </div>

                            <div class="form-field">
                                <label for="email">Email</label>
                                <input id="email" type="email" class="input-view" readonly>
                            </div>
                        </div>

                        <div class="perfil-senha">
                            <button type="button" id="btnAlterarSenha" class="btn-outline">
                                <i class="bi bi-key-fill"></i> Alterar senha
                            </button>

                            <div id="camposSenha" class="edit-form-grid" hidden>
                                <div class="form-field">
                                    <label for="senha_atual" class="campo-obrigatorio">Senha atual</label>
                                    <div class="input-senha">
                                        <input type="password" id="senha_atual" name="senha_atual" autocomplete="current-password">
                                        <button type="button" class="toggle-senha" aria-label="Mostrar senha"><i class="bi bi-eye"></i></button>
                                    </div>
                                </div>

                                <div class="form-field">
                                    <label for="nova_senha" class="campo-obrigatorio">Nova senha</label>
                                    <div class="input-senha">
                                        <input type="password" id="nova_senha" name="nova_senha" autocomplete="new-password" placeholder="Mínimo de 6 caracteres">
                                        <button type="button" class="toggle-senha" aria-label="Mostrar senha"><i class="bi bi-eye"></i></button>
                                    </div>
                                </div>

                                <div class="form-field">
                                    <label for="confirmar_senha" class="campo-obrigatorio">Confirmar nova senha</label>
                                    <div class="input-senha">
                                        <input type="password" id="confirmar_senha" name="confirmar_senha" autocomplete="new-password">
                                        <button type="button" class="toggle-senha" aria-label="Mostrar senha"><i class="bi bi-eye"></i></button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="perfil-nota">
                            <strong>Nota:</strong>
                            Para alterar Email, CPF ou Cargo, entre em contato com o administrador do sistema.
                        </div>

                        <div class="edit-form-actions">
                            <button type="button" id="btnCancelarPerfil" class="btn-secondary">Cancelar</button>
                            <button type="submit" class="btn-primary">Salvar</button>
                        </div>
                    </form>
                </section>

<div id="modalRecorteFoto" class="modal oculta">
    <div class="modal-content recorte-conteudo">
        <div class="modal-header">
            <h2>Ajustar foto</h2>
            <button type="button" id="btnFecharRecorte" class="modal-close" aria-label="Fechar">&times;</button>
        </div>
        <p>Arraste a imagem para posicionar e use a barra para aproximar.</p>

        <div id="areaRecorte" class="recorte-area">
            <img id="imagemRecorte" alt="Pré-visualização da foto">
        </div>

        <div class="recorte-zoom">
            <i class="bi bi-zoom-out"></i>
            <input type="range" id="zoomRecorte" min="1" max="3" step="0.01" value="1" aria-label="Zoom">
            <i class="bi bi-zoom-in"></i>
        </div>

        <div class="form-actions">
            <button type="button" id="btnCancelarRecorte" class="btn-secondary">Cancelar</button>
            <button type="button" id="btnConfirmarRecorte" class="btn-primary">Usar foto</button>
        </div>
    </div>
</div>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
