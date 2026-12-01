<?php
session_start();

require_once __DIR__ . '/../controller/Usuario.php';

header('Content-Type: application/json; charset=utf-8');

function somenteNumeros($valor) {
    return preg_replace('/\D/', '', $valor ?? '');
}

function responder($sucesso, $mensagem, $campo = null, $extra = []) {
    echo json_encode(array_merge(['success' => $sucesso, 'message' => $mensagem, 'campo' => $campo], $extra));
    exit;
}

function cpfValido($cpf) {
    if (strlen($cpf) !== 11 || preg_match('/^(\d)\1{10}$/', $cpf)) {
        return false;
    }
    for ($t = 9; $t < 11; $t++) {
        $soma = 0;
        for ($i = 0; $i < $t; $i++) {
            $soma += (int) $cpf[$i] * (($t + 1) - $i);
        }
        $digito = ((10 * $soma) % 11) % 10;
        if ((int) $cpf[$t] !== $digito) {
            return false;
        }
    }
    return true;
}

function formatarNome($nome) {
    $minusculas = ['da', 'das', 'de', 'do', 'dos', 'e'];
    $palavras = explode(' ', preg_replace('/\s+/', ' ', mb_strtolower(trim($nome), 'UTF-8')));
    foreach ($palavras as $indice => $palavra) {
        if ($indice === 0 || !in_array($palavra, $minusculas, true)) {
            $palavras[$indice] = mb_strtoupper(mb_substr($palavra, 0, 1, 'UTF-8'), 'UTF-8') . mb_substr($palavra, 1, null, 'UTF-8');
        }
    }
    return implode(' ', $palavras);
}

function validarDadosUsuario(Usuario $objUsuario, $ignorarId = 0) {
    $cargos = ['Presidente', 'Administrador', 'Financeiro', 'Tesoureiro'];

    $dados = [
        'nome'     => formatarNome($_POST['nome'] ?? ''),
        'cpf'      => somenteNumeros($_POST['cpf'] ?? ''),
        'telefone' => somenteNumeros($_POST['telefone'] ?? ''),
        'email'    => trim($_POST['email'] ?? ''),
        'tipo'     => trim($_POST['tipo'] ?? '')
    ];

    $obrigatorios = [
        'nome'     => ['nome', 'Informe o nome.'],
        'cpf'      => ['cpf_cnpj', 'Informe o CPF.'],
        'telefone' => ['telefone', 'Informe o telefone.'],
        'email'    => ['email', 'Informe o email.'],
        'tipo'     => ['tipo', 'Selecione o cargo.']
    ];
    foreach ($obrigatorios as $chave => [$campo, $mensagem]) {
        if ($dados[$chave] === '') {
            responder(false, $mensagem, $campo);
        }
    }

    if (mb_strlen($dados['nome']) > 100) {
        responder(false, 'O nome pode ter no máximo 100 caracteres.', 'nome');
    }
    if (!cpfValido($dados['cpf'])) {
        responder(false, 'CPF inválido. Verifique os dados.', 'cpf_cnpj');
    }
    if (strlen($dados['telefone']) < 10 || strlen($dados['telefone']) > 11) {
        responder(false, 'O telefone precisa ter DDD e número.', 'telefone');
    }
    if (!filter_var($dados['email'], FILTER_VALIDATE_EMAIL) || mb_strlen($dados['email']) > 100) {
        responder(false, 'Insira um Email Válido.', 'email');
    }
    if (!in_array($dados['tipo'], $cargos, true) && !($ignorarId > 0 && $dados['tipo'] === ($_POST['tipo_atual'] ?? null))) {
        responder(false, 'Selecione um cargo válido.', 'tipo');
    }
    if ($objUsuario->cpfExiste($dados['cpf'], $ignorarId)) {
        responder(false, 'Já existe um usuário com este CPF.', 'cpf_cnpj');
    }
    if ($objUsuario->emailExiste($dados['email'], $ignorarId)) {
        responder(false, 'Já existe um usuário com este email.', 'email');
    }

    return $dados;
}

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    responder(false, 'Sua sessão expirou. Entre novamente.');
}

$objUsuario = new Usuario();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $idUsuario = (int) ($_GET['id'] ?? 0);
    $dados = $idUsuario > 0 ? $objUsuario->buscar_por_id($idUsuario) : false;

    if (!$dados) {
        responder(false, 'Usuário não encontrado.');
    }

    responder(true, 'Dados carregados.', null, ['data' => $dados]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Requisição inválida.');
}

$idUsuario = (int) ($_POST['id_usuario'] ?? 0);
$atual = $idUsuario > 0 ? $objUsuario->buscar_por_id($idUsuario) : false;

if (!$atual) {
    responder(false, 'Usuário não encontrado.');
}

$_POST['tipo_atual'] = $atual['tipo'];
$dados = validarDadosUsuario($objUsuario, $idUsuario);

$objUsuario->id_usuario = $idUsuario;
$objUsuario->nome       = $dados['nome'];
$objUsuario->cpf        = $dados['cpf'];
$objUsuario->telefone   = $dados['telefone'];
$objUsuario->email      = $dados['email'];
$objUsuario->tipo       = $dados['tipo'];

if ($objUsuario->editar() === false) {
    responder(false, 'Não foi possível salvar o usuário. Tente novamente.');
}

if ($idUsuario === (int) $_SESSION['usuario_id']) {
    $_SESSION['usuario_nome']  = $dados['nome'];
    $_SESSION['usuario_email'] = $dados['email'];
}

responder(true, 'Usuário atualizado.');
