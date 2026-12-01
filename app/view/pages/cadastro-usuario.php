<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js",
    "../js/form-usuario.js",
    "../js/cadastro-usuario.js"
    ];

echo loadHeader("Cadastro Usuário - Alma Pantaneira", $scriptsPagina); ?>

<section class="content-header">
    <div>
        <h1>Cadastro de Usuário</h1>
        <p>Gerenciar e Cadastrar Usuário</p>
    </div>
    <a href="listagem-usuario.php" class="btn-outline" onclick="confirmarSairUsuario(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">
    <div class="form-title">
        <h2>Cadastrar Usuário</h2>
    </div>

    <?php require "../components/form-usuario.php"; ?>
</section>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
