<?php require_once "../components/header.php"; ?>
<?php require_once "../../utils/loadFooter.php" ; 

$scriptsPagina = [
    "../js/modal-confirmacao.js",
    "../js/form-doador.js",
    "../js/cadastro-doador.js",
    "../js/mascara-validacao.js",
    "../js/mascara-endereco.js",
    "../js/consulta-cnpj.js"
];

echo loadHeader("Cadastro Doador - Alma Pantaneira", $scriptsPagina); ?>

<section class="content-header">
  <div>
    <h1> Doadores </h1>
    <p> Gerenciar e Cadastrar Doador </p>
  </div>
  <a href="listagem-doador.php" class="btn-outline" onclick="confirmarVoltar(event)"><i class="bi bi-arrow-left"></i> Voltar para Lista</a>
</section>

<section class="card">
  <?php require "../components/form-doador.php"; ?>
</section>

<?php require "../components/modal-confirmacao.php"; ?>

<?= loadFooter() ?>
