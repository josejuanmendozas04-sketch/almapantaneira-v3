<?php

require_once __DIR__ . '/../model/Database.php';

    class Fornecedor {
        
        public ?int $id_fornecedor;
        public string $nome;
        public string $razao_social;
        public string $cpf_cnpj;
        public string $telefone;
        public string $email;
        public string $contato;
        public ?int $id_endereco;   


    public function cadastrar()
    {
        $db = new Database('fornecedor');

            $res = $db->insertLastId([
                "nome" => $this->nome,
                "razao_social" => $this->razao_social,
                "cpf_cnpj" => $this->cpf_cnpj,
                "telefone" => $this->telefone,
                "email" => $this->email,
                "contato" => $this->contato,
                "id_endereco" => $this->id_endereco
            ]);   

            return (int) $res;
        }	

        public function cnpjExiste($cnpj, $ignorarId = 0)
        {
            $db = new Database('fornecedor');
            $res = $db->execute('SELECT id_fornecedor FROM fornecedor WHERE cpf_cnpj = ? AND id_fornecedor <> ?', [$cnpj, (int) $ignorarId]);
            return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
        }

        public function buscarPorId($idFornecedor)
        {
            $db = new Database('fornecedor');
            $res = $db->execute('SELECT f.id_fornecedor, f.nome, f.razao_social, f.cpf_cnpj, f.telefone, f.email, f.contato,
                    f.id_endereco, f.status_fornecedor,
                    e.cep, e.logradouro, e.numero, e.complemento, e.bairro, e.cidade, e.estado
                FROM fornecedor f
                LEFT JOIN endereco e ON e.id_endereco = f.id_endereco
                WHERE f.id_fornecedor = ?', [(int) $idFornecedor]);
            return $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
        }

        public function enderecoCompartilhado($idEndereco, $idFornecedor)
        {
            $db = new Database('fornecedor');
            $res = $db->execute('SELECT
                    (SELECT COUNT(*) FROM fornecedor WHERE id_endereco = ? AND id_fornecedor <> ?)
                    + (SELECT COUNT(*) FROM doador WHERE id_endereco = ?) AS total', [(int) $idEndereco, (int) $idFornecedor, (int) $idEndereco]);
            $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;
            return $linha ? (int) $linha['total'] > 0 : true;
        }
        
        public function buscar($filtros = [])
        {
            $db = new Database('fornecedor');

            $condicoes = [];
            $parametros = [];

            $busca = trim($filtros['buscar'] ?? '');
            if ($busca !== '') {
                $termo = '%' . $busca . '%';
                $condicao = 'nome LIKE ? OR razao_social LIKE ?';
                $parametros[] = $termo;
                $parametros[] = $termo;

                $numeros = preg_replace('/\D/', '', $busca);
                if ($numeros !== '') {
                    $condicao .= ' OR cpf_cnpj LIKE ?';
                    $parametros[] = '%' . $numeros . '%';
                }
                $condicoes[] = '(' . $condicao . ')';
            }

            $status = $filtros['status'] ?? '';
            if ($status === '0' || $status === '1') {
                $condicoes[] = 'status_fornecedor = ?';
                $parametros[] = (int) $status;
            }

            $where = $condicoes ? 'WHERE ' . implode(' AND ', $condicoes) : '';

            $res = $db->execute("SELECT id_fornecedor, nome, razao_social, cpf_cnpj, telefone, email, contato, status_fornecedor
                FROM fornecedor
                $where
                ORDER BY status_fornecedor DESC, nome ASC", $parametros);

            return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
        }

        public function existe($idFornecedor)
        {
            $db = new Database('fornecedor');
            $res = $db->execute('SELECT id_fornecedor FROM fornecedor WHERE id_fornecedor = ?', [(int) $idFornecedor]);
            return $res ? $res->fetch(PDO::FETCH_ASSOC) !== false : false;
        }

        public function buscarPorStatus() {

            $db = new Database('fornecedor');

            $order = "ORDER BY status_fornecedor DESC";

            return $db->select_order_by($order);

        }

        public function buscar_por_id()
        {
            $db = new Database('fornecedor');

            $res = $db->select_all_with_where("id_fornecedor = '{$_SESSION["fornecedor_id"]}'");

            return $res;
        }

        public function editar()
        {
            $db = new Database('fornecedor');

            $res = $db->update([
                "id_fornecedor" => $this->id_fornecedor,
                "nome" => $this->nome,
                "razao_social" => $this->razao_social,
                "cpf_cnpj" => $this->cpf_cnpj,
                "telefone" => $this->telefone,
                "email" => $this->email,
                "contato" => $this->contato,
                "id_endereco" => $this->id_endereco
            ]);

            return $res;
        }

        public function atualizarStatus($id_fornecedor, $status) 
        {
            $db = new Database('fornecedor');

            $res = $db->update_in_id($id_fornecedor, [
                "status_fornecedor" => $status
            ]);

            return $res;
        }
        
    }

