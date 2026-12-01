<?php
require_once __DIR__ . '/../controller/Projeto.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Requisição inválida.']);
    exit;
}

$id_projeto = (int) ($_POST['id_projeto'] ?? 0);
$status = (int) ($_POST['status'] ?? 0) === 1 ? 1 : 0;

if ($id_projeto <= 0) {
    echo json_encode(['success' => false, 'message' => 'Projeto inválido.']);
    exit;
}

$resultado = (new Projeto())->atualizarStatus($id_projeto, $status);

echo json_encode($resultado !== false
    ? ['success' => true]
    : ['success' => false, 'message' => 'Erro ao atualizar o status no banco de dados.']);
