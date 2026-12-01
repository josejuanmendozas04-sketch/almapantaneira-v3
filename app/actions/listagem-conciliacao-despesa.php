<?php
session_start();

require_once __DIR__ . '/../controller/Despesa.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$filtros = [
    'buscar'      => $_GET['buscar'] ?? '',
    'data_inicio' => $_GET['data_inicio'] ?? '',
    'data_fim'    => $_GET['data_fim'] ?? '',
    'status'      => $_GET['status'] ?? ''
];

$objDespesa = new Despesa();

echo json_encode([
    'success' => true,
    'data'    => $objDespesa->buscarConciliacao($filtros),
    'resumo'  => $objDespesa->resumoConciliacao(),
    'hoje'    => $objDespesa->dataHoje()
]);
