<?php

require_once __DIR__ . '/../model/Database.php';

class Login {
    public string $email;
    public string $senha;

    public function entrar(){
        $db = new Database("usuario");

        $login = trim($this->email);
        $cpf = preg_replace('/\D/', '', $login);

        if (strpos($login, '@') === false && strlen($cpf) === 11) {
            $consulta = $db->execute('SELECT * FROM usuario WHERE cpf = ? LIMIT 1', [$cpf]);
        } else {
            $consulta = $db->execute('SELECT * FROM usuario WHERE email = ? LIMIT 1', [$login]);
        }
        $user = $consulta ? $consulta->fetch(PDO::FETCH_ASSOC) : false;

        if (!$user || (int) $user['status_usuario'] !== 1) {
            return false;
        }

        return password_verify($this->senha, $user['senha']) ? $user : false;
    }

    public function precisaTrocarSenha(array $usuario): bool
    {
        return (int) ($usuario['primeiro_acesso'] ?? 0) === 1;
    }
}

?>