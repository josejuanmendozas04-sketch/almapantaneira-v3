<?php
require_once __DIR__ . '/../controller/Projeto.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$projeto = (new Projeto())->buscar_por_id((int) ($_GET['id'] ?? 0));

if (!$projeto) {
    echo json_encode(['success' => false, 'message' => 'Projeto não encontrado.']);
    exit;
}

echo json_encode(['success' => true, 'projeto' => $projeto]);
