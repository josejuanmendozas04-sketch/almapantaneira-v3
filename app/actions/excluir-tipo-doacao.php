<?php

require "../controller/TipoDoacao.php";

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido.']);
    exit;
}

$id = (int)($_POST['id_tipo_doacao'] ?? 0);

$objTipoDoacao = new TipoDoacao();
$atual = $objTipoDoacao->buscarPorId($id);

if (!$atual) {
    echo json_encode(['success' => false, 'message' => 'Tipo de doação não encontrado.']);
    exit;
}

$uso = $objTipoDoacao->contarUso($atual['descricao']);

if ($uso > 0) {
    echo json_encode([
        'success' => false,
        'message' => $uso === 1 ? 'Este tipo está em uso em 1 doação e não pode ser apagado.' : "Este tipo está em uso em $uso doações e não pode ser apagado."
    ]);
    exit;
}

$res = $objTipoDoacao->excluir($id);

echo json_encode([
    'success' => $res,
    'message' => $res ? 'Tipo de doação apagado com sucesso.' : 'Não foi possível apagar o tipo de doação.',
    'descricao' => $atual['descricao']
]);
