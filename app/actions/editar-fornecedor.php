<?php
session_start();

require_once __DIR__ . '/../controller/Fornecedor.php';
require_once __DIR__ . '/../controller/Endereco.php';

header('Content-Type: application/json; charset=utf-8');

function somenteNumeros($valor) {
    return preg_replace('/\D/', '', $valor ?? '');
}

function responder($sucesso, $mensagem, $campo = null, $extra = []) {
    echo json_encode(array_merge(['success' => $sucesso, 'message' => $mensagem, 'campo' => $campo], $extra));
    exit;
}

if (empty($_SESSION['usuario_id'])) {
    responder(false, 'Sua sessão expirou. Entre novamente.');
}

$objFornecedor = new Fornecedor();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $idFornecedor = (int) ($_GET['id_fornecedor'] ?? 0);
    $dados = $idFornecedor > 0 ? $objFornecedor->buscarPorId($idFornecedor) : false;

    if (!$dados) {
        responder(false, 'Fornecedor não encontrado.');
    }

    responder(true, '', null, ['data' => $dados]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Requisição inválida.');
}

$idFornecedor = (int) ($_POST['id_fornecedor'] ?? 0);
$atual = $idFornecedor > 0 ? $objFornecedor->buscarPorId($idFornecedor) : false;

if (!$atual) {
    responder(false, 'Fornecedor não encontrado.');
}

$nome         = trim($_POST['nome'] ?? '');
$razao_social = trim($_POST['razao_social'] ?? '');
$cnpj         = somenteNumeros($_POST['cpf_cnpj'] ?? '');
$telefone     = somenteNumeros($_POST['telefone'] ?? '');
$email        = trim($_POST['email'] ?? '');
$contato      = trim($_POST['contato'] ?? '');
$cep          = somenteNumeros($_POST['cep'] ?? '');
$logradouro   = trim($_POST['logradouro'] ?? '');
$numero       = trim($_POST['numero'] ?? '');
$complemento  = trim($_POST['complemento'] ?? '');
$bairro       = trim($_POST['bairro'] ?? '');
$cidade       = trim($_POST['cidade'] ?? '');
$estado       = trim($_POST['estado'] ?? '');

$obrigatorios = [
    'nome_fornecedor'    => [$nome, 'Informe o nome fantasia.'],
    'razao_social'       => [$razao_social, 'Informe a razão social.'],
    'cpf_cnpj'           => [$cnpj, 'Informe o CNPJ.'],
    'telefone'           => [$telefone, 'Informe o telefone.'],
    'email'              => [$email, 'Informe o email.'],
    'contato_fornecedor' => [$contato, 'Informe o contato.'],
    'cep'                => [$cep, 'Informe o CEP.'],
    'logradouro'         => [$logradouro, 'Informe o logradouro.'],
    'numero'             => [$numero, 'Informe o número.'],
    'bairro'             => [$bairro, 'Informe o bairro.'],
    'cidade'             => [$cidade, 'Informe a cidade.'],
    'estado'             => [$estado, 'Informe o estado.']
];

foreach ($obrigatorios as $campo => [$valor, $mensagem]) {
    if ($valor === '') {
        responder(false, $mensagem, $campo);
    }
}

$limites = [
    'nome_fornecedor'    => [$nome, 150],
    'razao_social'       => [$razao_social, 150],
    'email'              => [$email, 150],
    'contato_fornecedor' => [$contato, 100],
    'logradouro'         => [$logradouro, 150],
    'numero'             => [$numero, 10],
    'complemento'        => [$complemento, 150],
    'bairro'             => [$bairro, 150],
    'cidade'             => [$cidade, 150],
    'estado'             => [$estado, 50]
];

foreach ($limites as $campo => [$valor, $maximo]) {
    if (mb_strlen($valor, 'UTF-8') > $maximo) {
        responder(false, 'Este campo pode ter no máximo ' . $maximo . ' caracteres.', $campo);
    }
}

if (!validarCnpj($cnpj)) {
    responder(false, 'CNPJ inválido. Verifique os dados.', 'cpf_cnpj');
}

if (strlen($telefone) < 10 || strlen($telefone) > 11) {
    responder(false, 'O telefone precisa ter DDD e número.', 'telefone');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    responder(false, 'Insira um Email Válido.', 'email');
}

if (strlen($cep) !== 8) {
    responder(false, 'Formato de CEP inválido.', 'cep');
}

if ($objFornecedor->cnpjExiste($cnpj, $idFornecedor)) {
    responder(false, 'Já existe outro fornecedor com este CNPJ.', 'cpf_cnpj');
}

$endereco = new Endereco();
$endereco->cep         = $cep;
$endereco->logradouro  = $logradouro;
$endereco->numero      = $numero;
$endereco->complemento = $complemento;
$endereco->bairro      = $bairro;
$endereco->cidade      = $cidade;
$endereco->estado      = $estado;

$idEndereco = (int) ($atual['id_endereco'] ?? 0);

if ($idEndereco > 0 && !$objFornecedor->enderecoCompartilhado($idEndereco, $idFornecedor)) {
    $endereco->id_endereco = $idEndereco;
    if ($endereco->editar() === false) {
        responder(false, 'Não foi possível salvar o endereço.');
    }
} else {
    $idEndereco = (int) $endereco->cadastrar();
    if ($idEndereco <= 0) {
        responder(false, 'Não foi possível salvar o endereço.');
    }
}

$objFornecedor->id_fornecedor = $idFornecedor;
$objFornecedor->nome          = $nome;
$objFornecedor->razao_social  = $razao_social;
$objFornecedor->cpf_cnpj      = $cnpj;
$objFornecedor->telefone      = $telefone;
$objFornecedor->email         = $email;
$objFornecedor->contato       = $contato;
$objFornecedor->id_endereco   = $idEndereco;

if ($objFornecedor->editar() === false) {
    responder(false, 'Não foi possível atualizar o fornecedor.');
}

responder(true, 'Fornecedor atualizado com sucesso!', null, ['id_fornecedor' => $idFornecedor, 'nome' => $nome]);

function validarCnpj($cnpj) {
    if (strlen($cnpj) !== 14 || preg_match('/^(\d)\1+$/', $cnpj)) {
        return false;
    }
    foreach ([12, 13] as $tamanho) {
        $soma = 0;
        $pos = $tamanho - 7;
        for ($i = 0; $i < $tamanho; $i++) {
            $soma += (int) $cnpj[$i] * $pos--;
            if ($pos < 2) {
                $pos = 9;
            }
        }
        $digito = $soma % 11 < 2 ? 0 : 11 - ($soma % 11);
        if ((int) $cnpj[$tamanho] !== $digito) {
            return false;
        }
    }
    return true;
}
