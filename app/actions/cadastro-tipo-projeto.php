<?php
require_once __DIR__ . '/../controller/TipoProjeto.php';

header('Content-Type: application/json; charset=utf-8');

session_start();

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Sua sessão expirou. Entre novamente.']);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] == 'POST') {

    $descricao = formatarNomeProprio($_POST['descricao'] ?? '');

    if ($descricao === '') {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição não foi informada.'
        ]);
        exit;
    }

    if (mb_strlen($descricao) > 100) {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição pode ter no máximo 100 caracteres.'
        ]);
        exit;
    }

    $objTipoProjeto = new TipoProjeto();
    $objTipoProjeto->descricao = $descricao;

    if ($objTipoProjeto->existe($descricao)) {
        echo json_encode([
            'success' => false,
            'message' => 'Este tipo de projeto já existe.'
        ]);
        exit;
    }

    $res = (int)$objTipoProjeto->cadastrar();

    echo json_encode([
        'success' => $res > 0,
        'message' => $res > 0 ? 'Tipo de projeto cadastrado com sucesso.' : 'Não foi possível cadastrar.',
        'descricao' => $descricao
    ]);

    exit;
}

echo json_encode([
    'success' => false,
    'message' => 'Método não permitido.'
]);
