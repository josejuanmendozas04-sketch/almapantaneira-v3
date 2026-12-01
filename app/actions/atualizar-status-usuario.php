<?php
session_start();

require_once __DIR__ . '/../controller/Usuario.php';

header('Content-Type: application/json; charset=utf-8');

function responder($sucesso, $mensagem) {
    echo json_encode(['success' => $sucesso, 'message' => $mensagem]);
    exit;
}

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    responder(false, 'Sua sessão expirou. Entre novamente.');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Requisição inválida.');
}

$idUsuario = (int) ($_POST['id_usuario'] ?? 0);
$status = $_POST['status'] ?? '';

if (!in_array($status, ['0', '1'], true)) {
    responder(false, 'Status inválido.');
}

if ($idUsuario === (int) $_SESSION['usuario_id'] && $status === '0') {
    responder(false, 'Você não pode desativar o seu próprio usuário.');
}

$objUsuario = new Usuario();

if (!$objUsuario->buscar_por_id($idUsuario)) {
    responder(false, 'Usuário não encontrado.');
}

if (!$objUsuario->atualizarStatus($idUsuario, (int) $status)) {
    responder(false, 'Não foi possível atualizar o status. Tente novamente.');
}

responder(true, $status === '1' ? 'Usuário ativado.' : 'Usuário desativado.');
