<?php
require_once __DIR__ . '/../controller/Projeto.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

function responder($sucesso, $mensagem, $campo = null) {
    echo json_encode(['success' => $sucesso, 'message' => $mensagem, 'campo' => $campo]);
    exit;
}

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    responder(false, 'Sua sessão expirou. Entre novamente.');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Requisição inválida.');
}

$objProjeto = new Projeto();
$validacao = $objProjeto->validarDados($_POST);

if (isset($validacao['erro'])) {
    responder(false, $validacao['erro'], $validacao['campo']);
}

$objProjeto->preencher($validacao['dados']);
$objProjeto->id_usuario = (int) $_SESSION['usuario_id'];

if (!$objProjeto->cadastrar()) {
    responder(false, 'Não foi possível cadastrar o projeto. Tente novamente.');
}

responder(true, 'Projeto cadastrado com sucesso!');
