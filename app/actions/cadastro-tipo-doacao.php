<?php

require "../controller/TipoDoacao.php";

header('Content-Type: application/json');

if ($_SERVER["REQUEST_METHOD"] == 'POST') {

    $descricao = TipoDoacao::formatarDescricao($_POST['descricao'] ?? '');

    if ($descricao === '') {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição não foi informada.'
        ]);
        exit;
    }

    if (mb_strlen($descricao, 'UTF-8') > 100) {
        echo json_encode([
            'success' => false,
            'message' => 'A descrição pode ter no máximo 100 caracteres.'
        ]);
        exit;
    }

    $objTipoDoacao = new TipoDoacao();

    $objTipoDoacao->descricao = $descricao;

    if ($objTipoDoacao->existe($objTipoDoacao->descricao)) {
        echo json_encode([
            'success' => false,
            'message' => 'Este tipo de doação já existe.'
        ]);
        exit;
    }

    $res = (int)$objTipoDoacao->cadastrar();

    echo json_encode([
        'success' => $res > 0,
        'message' => $res > 0 ? 'Tipo de doação cadastrado com sucesso.' : 'Não foi possível cadastrar',
        'id_tipo_doacao' => $res,
        'descricao' => $objTipoDoacao->descricao
    ]);

    exit;
}

echo json_encode([
    'success' => false,
    'message' => 'Método não permitido.'
]);
