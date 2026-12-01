<?php

require_once "../controller/Doacao.php";

header("Content-Type: application/json; charset=utf-8");

$filtros = [
    'buscar'  => $_GET['buscar'] ?? '',
    'periodo' => $_GET['periodo'] ?? '',
    'tipo'    => $_GET['tipo'] ?? '',
    'projeto' => $_GET['projeto'] ?? '',
    'status'  => $_GET['status'] ?? ''
];

$objDoacao = new Doacao();

$res = $objDoacao->buscarDoacoes($filtros);

echo json_encode($res);
