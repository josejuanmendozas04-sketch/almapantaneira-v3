<?php
session_start();

require_once __DIR__ . '/../controller/Despesa.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    echo json_encode(['sucesso' => false, 'mensagem' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['sucesso' => false, 'mensagem' => 'Requisição inválida.']);
    exit;
}

$id_despesa = (int) ($_POST['id_despesa'] ?? 0);
$status     = $_POST['status'] ?? '';

if ($id_despesa <= 0 || !in_array($status, ['0', '1'], true)) {
    echo json_encode(['sucesso' => false, 'mensagem' => 'Dados inválidos recebidos.']);
    exit;
}

$objDespesa = new Despesa();

if (!$objDespesa->buscar_despesa_por_id($id_despesa)) {
    echo json_encode(['sucesso' => false, 'mensagem' => 'Despesa não encontrada.']);
    exit;
}

$resultado = $objDespesa->atualizarStatus($id_despesa, (int) $status);

echo json_encode([
    'sucesso'  => $resultado !== false,
    'mensagem' => $resultado !== false ? '' : 'Erro ao atualizar o status no banco de dados.'
]);
