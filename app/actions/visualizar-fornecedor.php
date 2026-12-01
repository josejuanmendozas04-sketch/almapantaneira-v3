<?php
session_start();

require_once __DIR__ . '/../controller/Fornecedor.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$idFornecedor = (int) ($_GET['id'] ?? 0);
$objFornecedor = new Fornecedor();
$fornecedor = $idFornecedor > 0 ? $objFornecedor->buscarPorId($idFornecedor) : false;

if (!$fornecedor) {
    echo json_encode(['success' => false, 'message' => 'Fornecedor não encontrado.']);
    exit;
}

echo json_encode(['success' => true, 'fornecedor' => $fornecedor]);
