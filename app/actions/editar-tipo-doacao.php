<?php

require "../controller/TipoDoacao.php";

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$id = (int)($_POST['id_tipo_doacao'] ?? 0);
$descricao = TipoDoacao::formatarDescricao($_POST['descricao'] ?? '');

$objTipoDoacao = new TipoDoacao();
$atual = $objTipoDoacao->buscarPorId($id);

if (!$atual) {
    echo json_encode(['success' => false, 'message' => 'Tipo de doação não encontrado.']);
    exit;
}

if ($descricao === '') {
    echo json_encode(['success' => false, 'message' => 'A descrição não foi informada.']);
    exit;
}

if (mb_strlen($descricao, 'UTF-8') > 100) {
    echo json_encode(['success' => false, 'message' => 'A descrição pode ter no máximo 100 caracteres.']);
    exit;
}

if ($objTipoDoacao->existe($descricao, $id)) {
    echo json_encode(['success' => false, 'message' => 'Este tipo de doação já existe.']);
    exit;
}

$res = $objTipoDoacao->editar($id, $atual['descricao'], $descricao);

echo json_encode([
    'success' => $res,
    'message' => $res ? 'Tipo de doação editado com sucesso.' : 'Não foi possível editar o tipo de doação.',
    'descricao_anterior' => $atual['descricao'],
    'descricao' => $descricao
]);
