<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

$scriptsPagina = [
    "../js/mascara-validacao.js",
    "../js/mascara-endereco.js",
    "../js/consulta-cnpj.js",
    "../js/modal-confirmacao.js",
    "../js/form-fornecedor.js",
    "../js/editar-fornecedor.js"
    ];

echo loadHeader("Edição Fornecedor - Alma Pantaneira", $scriptsPagina); ?>

<section class="content-header">
    <div>
        <h1> Editar Fornecedor </h1>
        <p> Edição de Fornecedor </p>
    </div>
    <a href="listagem-fornecedor.php" class="btn-outline" onclick="confirmarSairEdicao(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">
    <div class="form-title">
        <h2>Editar Fornecedor</h2>
    </div>

    <?php require "../components/form-fornecedor.php"; ?>
</section>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
