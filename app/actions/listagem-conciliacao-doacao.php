<?php

require_once "../controller/Doacao.php";

header("Content-Type: application/json; charset=utf-8");

$filtros = [
    'buscar' => $_GET['buscar'] ?? '',
    'data_inicio' => $_GET['data_inicio'] ?? '',
    'data_fim' => $_GET['data_fim'] ?? '',
    'projeto' => $_GET['projeto'] ?? '',
    'status' => $_GET['status'] ?? ''
];

$objDoacao = new Doacao();

echo json_encode([
    'success' => true,
    'data' => $objDoacao->buscarConciliacao($filtros),
    'resumo' => $objDoacao->resumoConciliacao()
]);
