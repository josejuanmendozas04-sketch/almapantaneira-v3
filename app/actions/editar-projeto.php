<?php
require_once __DIR__ . '/../controller/Projeto.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

function responder($sucesso, $mensagem, $campo = null, $extra = []) {
    echo json_encode(array_merge(['success' => $sucesso, 'message' => $mensagem, 'campo' => $campo], $extra));
    exit;
}

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    responder(false, 'Sua sessão expirou. Entre novamente.');
}

$objProjeto = new Projeto();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $projeto = $objProjeto->buscar_por_id((int) ($_GET['id'] ?? 0));

    if (!$projeto) {
        responder(false, 'Projeto não encontrado.');
    }

    responder(true, 'Projeto carregado.', null, ['data' => $projeto]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Requisição inválida.');
}

$idProjeto = (int) ($_POST['id_projeto'] ?? 0);

$projetoAtual = $idProjeto > 0 ? $objProjeto->buscar_por_id($idProjeto) : false;

if (!$projetoAtual) {
    responder(false, 'Projeto não encontrado.');
}

$validacao = $objProjeto->validarDados($_POST, $idProjeto, $projetoAtual['tipo_projeto']);

if (isset($validacao['erro'])) {
    responder(false, $validacao['erro'], $validacao['campo']);
}

$objProjeto->preencher($validacao['dados']);
$objProjeto->id_projeto = $idProjeto;

if ($objProjeto->editar() === false) {
    responder(false, 'Não foi possível salvar as alterações. Tente novamente.');
}

responder(true, 'Projeto atualizado com sucesso!');
