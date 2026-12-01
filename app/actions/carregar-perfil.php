<?php
session_start();

require '../controller/Usuario.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['status' => 401, 'msg' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

$objUser = new Usuario();
$dados = $objUser->carregarPerfil($_SESSION['usuario_id']);

if ($dados === false) {
    echo json_encode(['status' => 400, 'msg' => 'Usuário inexistente.']);
    exit;
}

echo json_encode(['status' => 200, 'msg' => 'Dados requisitados com sucesso!', 'data' => $dados]);
