<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

$scriptsPagina = [
    "../js/mascara-validacao.js",
    "../js/modal-confirmacao.js",
    "../js/form-projeto.js",
    "../js/modal-tipo-projeto.js",
    "../js/cadastro-projeto.js"
    ];
    
echo loadHeader("Cadastro Projeto - Alma Pantaneira", $scriptsPagina); ?>

<link rel="stylesheet" href="../css/form-projeto.css">

                <section class="content-header">
                    <div>
                        <h1>Projetos</h1>
                        <p> Gerenciar e Cadastrar Projeto </p>
                    </div>
                    <a href="listagem-projeto.php" class="btn-outline"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
                </section>

                <section class="card">
                    <?php require "../components/form-projeto.php"; ?>
                </section>

<?php require "../components/modal-confirmacao.php"; ?>
<?= loadFooter() ?>