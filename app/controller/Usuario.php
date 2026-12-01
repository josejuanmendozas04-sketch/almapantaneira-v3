<?php

require_once __DIR__ . '/../model/Database.php';
require_once __DIR__ . '/Email.php';

class Usuario
{
    public ?int $id_usuario = null;
    public string $nome;
    public string $cpf;
    public string $telefone;
    public string $email;
    public string $senha;
    public string $tipo;
    public ?string $foto;
    public string $status_usuario;


    public function cadastrar()
    {
        $db = new Database('usuario');

        $res = $db->insert([
            "nome" => $this->nome,
            "cpf" => $this->cpf,
            "telefone" => $this->telefone,
            "email" => $this->email,
            "senha" => $this->senha,
            "tipo" => $this->tipo,
            "status_usuario" => 1,
            "primeiro_acesso" => 1,
        ]);

        return $res;
    }

    public function buscarFiltrado($filtros = [])
    {
        $db = new Database('usuario');

        $condicoes = [];
        $parametros = [];

        $busca = trim($filtros['buscar'] ?? '');
        if ($busca !== '') {
            $termo = '%' . $busca . '%';
            $condicao = 'nome LIKE ? OR email LIKE ?';
            $parametros[] = $termo;
            $parametros[] = $termo;

            $numeros = preg_replace('/\D/', '', $busca);
            if ($numeros !== '') {
                $condicao .= ' OR cpf LIKE ?';
                $parametros[] = '%' . $numeros . '%';
            }
            $condicoes[] = '(' . $condicao . ')';
        }

        $cargo = trim($filtros['cargo'] ?? '');
        if ($cargo !== '') {
            $condicoes[] = 'tipo = ?';
            $parametros[] = $cargo;
        }

        $status = $filtros['status'] ?? '';
        if (in_array($status, ['0', '1'], true)) {
            $condicoes[] = 'status_usuario = ?';
            $parametros[] = (int) $status;
        }

        $where = $condicoes ? 'WHERE ' . implode(' AND ', $condicoes) : '';
        $consulta = $db->execute("SELECT id_usuario, nome, cpf, telefone, email, tipo, status_usuario
            FROM usuario
            $where
            ORDER BY status_usuario DESC, nome", $parametros);

        return $consulta ? $consulta->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    // NOVO: remove acentos para a busca funcionar com "jose" e "José"
    private function removerAcentos($string)
    {
        $mapaAcentos = [
            'á' => 'a', 'à' => 'a', 'ã' => 'a', 'â' => 'a', 'ä' => 'a',
            'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
            'í' => 'i', 'ì' => 'i', 'î' => 'i', 'ï' => 'i',
            'ó' => 'o', 'ò' => 'o', 'õ' => 'o', 'ô' => 'o', 'ö' => 'o',
            'ú' => 'u', 'ù' => 'u', 'û' => 'u', 'ü' => 'u',
            'ç' => 'c', 'ñ' => 'n'
        ];
        return strtr($string, $mapaAcentos);
    }

    public function buscar_por_id($id_user)
    {
        $db = new Database('usuario');
        $consulta = $db->execute(
            'SELECT id_usuario, nome, cpf, telefone, email, tipo, foto, status_usuario FROM usuario WHERE id_usuario = ?',
            [(int) $id_user]
        );

        return $consulta ? $consulta->fetch(PDO::FETCH_ASSOC) : false;
    }

    
  public function editar()
    {
        $db = new Database('usuario');

        // Campos que sempre são atualizados
        $dados = [
            "id_usuario" => $this->id_usuario,
            "nome"       => $this->nome,
            "cpf"        => $this->cpf,
            "telefone"   => $this->telefone,
            "email"      => $this->email,
            "tipo"       => $this->tipo
        ];

        $res = $db->update($dados);

        return $res;
    }

        
    public function editarPerfil()
    {
        $db = new Database('usuario');
        $dados = [
            "id_usuario" => $this->id_usuario,
            "nome" => $this->nome,
            "telefone" => $this->telefone
        ];

        // Adiciona a senha somente se houver uma nova senha
        if (!empty($this->senha)) {
            $dados["senha"] = $this->senha;
        }

        // Inclui a foto somente se houver uma nova imagem
        if (!empty($this->foto)) {
            $dados["foto"] = $this->foto;
        }

        $res = $db->update($dados);

        return $res;
    }

    public function buscarComSenha($id_user)
    {
        $db = new Database('usuario');
        $consulta = $db->execute('SELECT id_usuario, senha, foto FROM usuario WHERE id_usuario = ?', [(int) $id_user]);

        return $consulta ? $consulta->fetch(PDO::FETCH_ASSOC) : false;
    }

    public function removerFoto($id_user)
    {
        $db = new Database('usuario');

        return $db->execute('UPDATE usuario SET foto = NULL WHERE id_usuario = ?', [(int) $id_user]) !== false;
    }

    public function cpfExiste($cpf, $ignorarId = 0)
    {
        $db = new Database('usuario');
        $consulta = $db->execute('SELECT id_usuario FROM usuario WHERE cpf = ? AND id_usuario <> ? LIMIT 1', [$cpf, (int) $ignorarId]);

        return $consulta && $consulta->fetch(PDO::FETCH_ASSOC) !== false;
    }

    public function emailExiste($email, $ignorarId = 0)
    {
        $db = new Database('usuario');
        $consulta = $db->execute('SELECT id_usuario FROM usuario WHERE email = ? AND id_usuario <> ? LIMIT 1', [$email, (int) $ignorarId]);

        return $consulta && $consulta->fetch(PDO::FETCH_ASSOC) !== false;
    }

    public function carregarPerfil($id_user)
    {
        return $this->buscar_por_id($id_user);
    }

    public function atualizarStatus($id_usuario, $status) 
    {
        $db = new Database('usuario');

        $res = $db->update_in_id($id_usuario, [
            "status_usuario" => $status
        ]);

        return $res !== false;
    }

    public function verificarEmail()
        {
            try {
                $db = new Database('usuario');
                $consulta = $db->execute(
                    'SELECT id_usuario, email FROM usuario WHERE email = ? AND status_usuario = 1 LIMIT 1',
                    [trim($this->email)]
                );

                return $consulta ? $consulta->fetch(PDO::FETCH_ASSOC) : false;
            } catch (Exception $e) {
                error_log('Erro ao verificar e-mail: ' . $e->getMessage());
                return false;
            }
        }

    public function atualizarSenha($id_user)
        {
            try {
                $db = new Database('usuario');

                $result = $db->update([
                        'id_usuario' => $id_user,
                        'senha'           => $this->senha,
                        'primeiro_acesso' => 0
                    ]);

                return $result ? true : false;

            } catch (Exception $e) {
                error_log('Erro ao atualizar senha: ' . $e->getMessage());
                return false;
            }
        }

}
