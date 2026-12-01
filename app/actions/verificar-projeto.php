<?php
require_once __DIR__ . '/../controller/Projeto.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$nome = trim($_GET['nome'] ?? '');
$idProjeto = (int) ($_GET['id_projeto'] ?? 0);

echo json_encode([
    'success' => true,
    'existe'  => $nome !== '' && (new Projeto())->existe($nome, $idProjeto)
]);
