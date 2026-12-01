<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ;

$scriptsPagina = [
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js",
    "../js/form-projeto.js",
    "../js/modal-tipo-projeto.js",
    "../js/editar-projeto.js"
    ];

echo loadHeader("Edição Projeto - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/form-projeto.css">

<section class="content-header">
    <div>
        <h1>Edição de Projeto</h1>
        <p>Editar e gerenciar projeto</p>
    </div>
    <a href="listagem-projeto.php" class="btn-outline" onclick="confirmarSairEdicaoProjeto(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">
    <?php $tituloFormProjeto = 'Editar Projeto'; require "../components/form-projeto.php"; ?>
</section>

<?php require "../components/modal-confirmacao.php"; ?>
<?= loadFooter() ?>
