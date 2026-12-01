<?php
session_start();

require_once __DIR__ . '/../controller/Usuario.php';

header('Content-Type: application/json; charset=utf-8');

const TAMANHO_MINIMO_SENHA = 6;
const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

function responder($sucesso, $mensagem, $campo = null, $extra = []) {
    echo json_encode(array_merge(['success' => $sucesso, 'message' => $mensagem, 'campo' => $campo], $extra));
    exit;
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

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    responder(false, 'Sua sessão expirou. Entre novamente.');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Requisição inválida.');
}

$idUsuario = (int) $_SESSION['usuario_id'];
$objUsuario = new Usuario();
$atual = $objUsuario->buscarComSenha($idUsuario);

if (!$atual) {
    responder(false, 'Usuário não encontrado.');
}

$nome = formatarNome($_POST['nome'] ?? '');
$telefone = preg_replace('/\D/', '', $_POST['telefone'] ?? '');
$senhaAtual = $_POST['senha_atual'] ?? '';
$novaSenha = $_POST['nova_senha'] ?? '';
$confirmarSenha = $_POST['confirmar_senha'] ?? '';

if ($nome === '') {
    responder(false, 'Informe o nome.', 'nome');
}
if (mb_strlen($nome) > 100) {
    responder(false, 'O nome pode ter no máximo 100 caracteres.', 'nome');
}
if (strlen($telefone) < 10 || strlen($telefone) > 11) {
    responder(false, 'O telefone precisa ter DDD e número.', 'telefone');
}

$objUsuario->id_usuario = $idUsuario;
$objUsuario->nome = $nome;
$objUsuario->telefone = $telefone;
$objUsuario->senha = '';
$objUsuario->foto = null;

if ($senhaAtual !== '' || $novaSenha !== '' || $confirmarSenha !== '') {
    if (!password_verify($senhaAtual, $atual['senha'])) {
        responder(false, 'A senha atual está incorreta.', 'senha_atual');
    }
    if (strlen($novaSenha) < TAMANHO_MINIMO_SENHA) {
        responder(false, 'A nova senha precisa ter pelo menos ' . TAMANHO_MINIMO_SENHA . ' caracteres.', 'nova_senha');
    }
    if ($novaSenha !== $confirmarSenha) {
        responder(false, 'As senhas não coincidem.', 'confirmar_senha');
    }
    $objUsuario->senha = password_hash($novaSenha, PASSWORD_DEFAULT);
}

$fotoNova = null;
if (isset($_FILES['uploadFoto']) && $_FILES['uploadFoto']['error'] !== UPLOAD_ERR_NO_FILE) {
    $arquivo = $_FILES['uploadFoto'];

    if ($arquivo['error'] !== UPLOAD_ERR_OK) {
        responder(false, 'Não foi possível enviar a foto. Tente novamente.');
    }
    if ($arquivo['size'] > TAMANHO_MAXIMO_FOTO) {
        responder(false, 'A foto deve ter no máximo 5 MB.');
    }

    $tipos = ['image/jpeg' => 'jpg', 'image/png' => 'png'];
    $info = @getimagesize($arquivo['tmp_name']);
    if (!$info || !isset($tipos[$info['mime']])) {
        responder(false, 'Formato de foto inválido. Use uma imagem JPG ou PNG.');
    }

    $pasta = __DIR__ . '/../uploads/foto-perfil/';
    if (!is_dir($pasta) && !mkdir($pasta, 0755, true)) {
        responder(false, 'Não foi possível salvar a foto.');
    }

    $nomeArquivo = 'foto-user-' . bin2hex(random_bytes(8)) . '.' . $tipos[$info['mime']];
    if (!move_uploaded_file($arquivo['tmp_name'], $pasta . $nomeArquivo)) {
        responder(false, 'Não foi possível salvar a foto.');
    }

    $fotoNova = 'uploads/foto-perfil/' . $nomeArquivo;
    $objUsuario->foto = $fotoNova;
}

$removerFoto = !$fotoNova && ($_POST['remover_foto'] ?? '') === '1';

if ($objUsuario->editarPerfil() === false || ($removerFoto && !$objUsuario->removerFoto($idUsuario))) {
    if ($fotoNova) {
        @unlink(__DIR__ . '/../' . $fotoNova);
    }
    responder(false, 'Não foi possível salvar o perfil. Tente novamente.');
}

if (($fotoNova || $removerFoto) && !empty($atual['foto']) && strpos($atual['foto'], 'uploads/foto-perfil/') === 0) {
    @unlink(__DIR__ . '/../' . $atual['foto']);
}

$_SESSION['usuario_nome'] = $nome;

responder(true, 'Perfil atualizado.', null, ['foto' => $fotoNova]);
