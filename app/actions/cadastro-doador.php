<?php
require_once __DIR__ . '/../controller/Doador.php';
require_once __DIR__ . '/../controller/Endereco.php'; 

header('Content-Type: application/json; charset=utf-8');

function somenteNumeros($valor) {
    return preg_replace('/\D/', '', $valor ?? '');
}

if ($_SERVER["REQUEST_METHOD"] === 'POST') {

    $tipo = $_POST['tipo'] ?? '';
    if (!in_array($tipo, ['Pessoa Física', 'Pessoa Jurídica'], true)) {
        echo json_encode(['success' => false, 'message' => 'Tipo de doador inválido.']);
        exit;
    }

    $telefone = somenteNumeros($_POST['telefone']);
    if (strlen($telefone) < 10 || strlen($telefone) > 11) {
        echo json_encode(['success' => false, 'message' => 'Telefone incompleto. Use DDD + número (10 ou 11 dígitos).']);
        exit;
    }

    $cpf_cnpj = somenteNumeros($_POST['cpf_cnpj']);
    $objDoador = new Doador();
    if ($objDoador->documentoJaCadastrado($cpf_cnpj)) {
        $nomeDoc = $tipo === 'Pessoa Jurídica' ? 'CNPJ' : 'CPF';
        echo json_encode(['success' => false, 'message' => "Já existe um doador cadastrado com este {$nomeDoc}."]);
        exit;
    }

    $cep         = somenteNumeros($_POST['cep'] ?? '');
    $logradouro  = trim($_POST['logradouro'] ?? '');
    $numero      = trim($_POST['numero'] ?? '');
    $complemento = trim($_POST['complemento'] ?? '');
    $bairro      = trim($_POST['bairro'] ?? '');
    $cidade      = trim($_POST['cidade'] ?? '');
    $estado      = trim($_POST['estado'] ?? '');

    $contextoDoacao = ($_POST['contexto'] ?? '') === 'doacao';
    $valorDoacao = str_replace(',', '.', trim($_POST['valor_doacao'] ?? ''));
    $enderecoObrigatorio = !$contextoDoacao
        || (is_numeric($valorDoacao) && (float) $valorDoacao >= 1000);

    if ($enderecoObrigatorio) {
        $camposEndereco = [
            'cep' => [strlen($cep) === 8, 'Informe um CEP válido.'],
            'logradouro' => [$logradouro !== '', 'Informe o logradouro.'],
            'numero' => [$numero !== '', 'Informe o número.'],
            'bairro' => [$bairro !== '', 'Informe o bairro.'],
            'cidade' => [$cidade !== '', 'Informe a cidade.'],
            'estado' => [$estado !== '', 'Informe o estado.']
        ];

        foreach ($camposEndereco as $campo => [$valido, $mensagem]) {
            if (!$valido) {
                echo json_encode(['success' => false, 'message' => $mensagem]);
                exit;
            }
        }
    }

    $enderecoInformado = implode('', [$cep, $logradouro, $numero, $complemento, $bairro, $cidade, $estado]) !== '';
    $idEndereco = null;
    if ($enderecoObrigatorio || $enderecoInformado) {
        $endereco = new Endereco();
        $endereco->cep         = $cep;
        $endereco->logradouro  = $logradouro;
        $endereco->numero      = $numero;
        $endereco->complemento = $complemento;
        $endereco->bairro      = $bairro;
        $endereco->cidade      = $cidade;
        $endereco->estado      = $estado;
        $idEndereco = $endereco->cadastrar();

        if (!$idEndereco) {
            echo json_encode(['success' => false, 'message' => 'Erro ao cadastrar o endereço.']);
            exit;
        }
    }

    $objDoador->tipo          = $tipo;
    $objDoador->cpf_cnpj      = $cpf_cnpj;
    $objDoador->telefone      = $telefone;
    $objDoador->email         = $_POST['email'] ?? '';
    $objDoador->id_endereco   = $idEndereco;
    
    // Tratamento inteligente para a coluna 'nome'
    if ($tipo === 'Pessoa Física') {
        // Se for Pessoa Física, pega o campo 'nome' padrão
        $objDoador->nome            = $_POST['nome'] ?? '';
        $objDoador->razao_social    = null;
        $objDoador->contato_empresa = null;
    } else {
        // Se for Pessoa Jurídica, pega o 'nome_fantasia' e joga na propriedade 'nome'
        $objDoador->nome            = $_POST['nome_fantasia'] ?? '';
        $objDoador->razao_social    = $_POST['razao_social'] ?? '';
        $objDoador->contato_empresa = $_POST['contato_empresa'] ?? '';
    }

    $res = $objDoador->cadastrar();

    echo json_encode([
        'success' => (bool)$res,
        'message' => $res ? 'Cadastrado com Sucesso!' : 'Não foi possível cadastrar o doador.'
    ]);
    exit;
}