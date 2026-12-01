<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

$scriptsPagina = [
    "../js/mascara-validacao.js",
    "../js/mascara-endereco.js",
    "../js/consulta-cnpj.js",
    "../js/modal-confirmacao.js",
    "../js/form-fornecedor.js",
    "../js/cadastro-fornecedor.js"
    ];

echo loadHeader("Cadastro Fornecedor - Alma Pantaneira", $scriptsPagina); ?>

<section class="content-header">
    <div>
        <h1> Fornecedores </h1>
        <p> Gerenciar e Cadastrar Fornecedor </p>
    </div>
    <a href="listagem-fornecedor.php" class="btn-outline" onclick="confirmarSairFornecedor(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">
    <div class="form-title">
        <h2>Cadastrar Fornecedor</h2>
    </div>

    <?php require "../components/form-fornecedor.php"; ?>
</section>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
