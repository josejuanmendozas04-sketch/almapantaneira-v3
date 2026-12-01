<?php

session_start();

require_once "../controller/Doacao.php";

header("Content-Type: application/json; charset=utf-8");

$objDoacao = new Doacao();

if ($_SERVER["REQUEST_METHOD"] === 'GET') {
    $idDoacao = (int)($_GET['id'] ?? 0);

    echo json_encode([
        'success' => $idDoacao > 0,
        'comprovantes' => $idDoacao > 0 ? $objDoacao->listarComprovantes($idDoacao) : []
    ]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$idDoacao = (int)($_POST['id_doacao'] ?? 0);
$acao = $_POST['acao'] ?? '';
$idUsuario = (int)($_SESSION['usuario_id'] ?? 0);

if ($idUsuario <= 0) {
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

if ($idDoacao <= 0) {
    echo json_encode(['success' => false, 'message' => 'Doação não encontrada.']);
    exit;
}

if ($acao === 'confirmar') {
    $res = $objDoacao->confirmarConciliacao($idDoacao, $idUsuario);
    echo json_encode([
        'success' => $res,
        'message' => $res ? 'Recebimento confirmado com sucesso.' : 'Não foi possível confirmar. A doação pode já estar confirmada ou inativa.'
    ]);
    exit;
}

if ($acao === 'desfazer') {
    $res = $objDoacao->desfazerConciliacao($idDoacao);
    echo json_encode([
        'success' => $res,
        'message' => $res ? 'Conciliação desfeita. A doação voltou para pendente.' : 'Não foi possível desfazer. A doação pode já estar pendente ou inativa.'
    ]);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Ação inválida.']);
