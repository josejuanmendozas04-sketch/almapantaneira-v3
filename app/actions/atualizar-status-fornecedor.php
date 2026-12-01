<?php
session_start();

require_once __DIR__ . '/../controller/Fornecedor.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Requisição inválida.']);
    exit;
}

$id_fornecedor = (int) ($_POST['id_fornecedor'] ?? 0);
$status        = $_POST['status'] ?? '';

if ($id_fornecedor <= 0 || !in_array($status, ['0', '1'], true)) {
    echo json_encode(['success' => false, 'message' => 'Dados inválidos recebidos.']);
    exit;
}

$objFornecedor = new Fornecedor();

if (!$objFornecedor->existe($id_fornecedor)) {
    echo json_encode(['success' => false, 'message' => 'Fornecedor não encontrado.']);
    exit;
}

$res = $objFornecedor->atualizarStatus($id_fornecedor, (int) $status);

echo json_encode([
    'success' => $res !== false,
    'message' => $res !== false ? 'Status atualizado.' : 'Não foi possível atualizar o status.'
]);
