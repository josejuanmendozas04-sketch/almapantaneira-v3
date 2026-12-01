<?php
require_once __DIR__ . '/../controller/Doador.php';

header('Content-Type: application/json; charset=utf-8');

$cpf_cnpj  = preg_replace('/\D/', '', $_GET['cpf_cnpj'] ?? '');
$id_doador = (int)($_GET['id_doador'] ?? 0);

if ($cpf_cnpj === '') {
    echo json_encode(['existe' => false]);
    exit;
}

$objDoador = new Doador();
echo json_encode(['existe' => $objDoador->documentoJaCadastrado($cpf_cnpj, $id_doador)]);
