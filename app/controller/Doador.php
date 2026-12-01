<?php
require_once __DIR__ . '/../model/Database.php';
require_once __DIR__ . '/Endereco.php';

class Doador {
    public $id_doador;
    public $tipo;
    public $nome;
    public $cpf_cnpj;
    public $contato_empresa;
    public $razao_social;
    public $nome_fantasia;
    public $telefone;
    public $email;
    public $id_usuario;
    public $id_endereco;
    public $status_doador;

    public function cadastrar() {
        $db = new Database('doador');

        return $db->insert([
            'tipo'            => $this->tipo,
            'nome'            => $this->nome,
            'cpf_cnpj'        => $this->cpf_cnpj,
            'contato_empresa' => $this->contato_empresa,
            'razao_social'    => $this->razao_social,
            'telefone'        => $this->telefone,
            'email'           => $this->email,
            'id_endereco'     => $this->id_endereco
        ]);
    }
    public function editar() {
        $db = new Database('doador');
        
        return $db->update([
            'id_doador'       =>$this->id_doador,
            'tipo'            => $this->tipo,
            'nome'            => $this->nome,
            'cpf_cnpj'        => $this->cpf_cnpj,
            'contato_empresa' => $this->contato_empresa,
            'razao_social'    => $this->razao_social,
            'telefone'        => $this->telefone,
            'email'           => $this->email,
            'id_endereco'     => $this->id_endereco
        ]);
    }
    public function buscar(){
        $db = new Database('doador');

        $stmt = $db->select();

        return $stmt;
    }

    public function buscarDoadorCpfCnpj($cpf_cnpj){
        $db = new Database('doador');

        $stmt = $db->select_all_with_where("cpf_cnpj = $cpf_cnpj");

        return $stmt;
    }
    
    public function documentoJaCadastrado($cpf_cnpj, $ignorarId = 0) {
        $db = new Database('doador');
        $res = $db->execute('SELECT id_doador FROM doador WHERE cpf_cnpj = ? AND id_doador <> ? LIMIT 1', [$cpf_cnpj, (int)$ignorarId]);
        return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
    }

    public function listarTodos() {
        $db = new Database('doador');
        return $db->select();
    }

    public function listarTodosComEndereco() {
        $db = new Database('doador');
        $res = $db->execute(
            'SELECT d.*, e.cep, e.logradouro, e.numero, e.complemento, e.bairro, e.cidade, e.estado
             FROM doador d
             LEFT JOIN endereco e ON e.id_endereco = d.id_endereco'
        );
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    public function atualizarEndereco($idDoador, $idEndereco) {
        $db = new Database('doador');
        return $db->execute(
            'UPDATE doador SET id_endereco = ? WHERE id_doador = ?',
            [(int) $idEndereco, (int) $idDoador]
        ) !== false;
    }

    public function buscar_doador_com_endereco($id_doador) {
        $db = new Database('doador');
        $res = $db->execute(
            'SELECT d.*, e.cep, e.logradouro, e.numero, e.complemento, e.bairro, e.cidade, e.estado
             FROM doador d
             LEFT JOIN endereco e ON e.id_endereco = d.id_endereco
             WHERE d.id_doador = ?
             LIMIT 1',
            [(int) $id_doador]
        );
        return $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
    }

    public function atualizarStatus($id_doador, $status) 
    {
        $db = new Database('doador');

        $res = $db->update_in_id($id_doador, [
            "status_doador" => $status
        ]);

        return $res;
    }

    public function buscarPorStatus() {
            $db = new Database('doador');

            $order = "ORDER BY status_doador DESC";

            return $db->select_order_by($order);
        }

    public function listarComFiltros($filtros = []) {
        $db = new Database('doador');

        $tipo = $filtros['tipo'] ?? '';
        $status = $filtros['status_doador'] ?? '';

        return $db->select_doadores_com_filtros([
            'nome'          => trim($filtros['nome'] ?? ''),
            'cpf_cnpj'      => preg_replace('/\D/', '', $filtros['cpf_cnpj'] ?? ''),
            'tipo'          => in_array($tipo, ['Pessoa Física', 'Pessoa Jurídica'], true) ? $tipo : '',
            'status_doador' => in_array($status, ['0', '1'], true) ? $status : ''
        ]);
    }
}