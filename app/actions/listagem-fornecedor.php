<?php
session_start();

require_once __DIR__ . '/../controller/Fornecedor.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$filtros = [
    'buscar' => $_GET['buscar'] ?? '',
    'status' => $_GET['status'] ?? ''
];

$objFornecedor = new Fornecedor();

echo json_encode([
    'success' => true,
    'data'    => $objFornecedor->buscar($filtros)
]);
