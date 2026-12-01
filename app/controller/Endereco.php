<?php

require_once __DIR__ . '/../model/Database.php'; 

    class Endereco {

        public int $id_endereco;
        public string $cep;
        public string $logradouro;
        public string $numero;
        public string $complemento;
        public string $bairro;
        public string $cidade;
        public string $estado;
        public int $id_fornecedor;

        public function cadastrar(){
            $db = new Database('endereco');

            $id_endereco_cadastrado =  $db->insertLastId([
                                    'cep' => $this->cep,
                                    'logradouro' => $this->logradouro,
                                    'numero' => $this->numero,
                                    'complemento' => $this->complemento,
                                    'bairro' => $this->bairro,
                                    'cidade' => $this->cidade,
                                    'estado' => $this->estado
                                ]);

            return $id_endereco_cadastrado;
        }

        public function buscar()
        {
            $db = new Database('endereco');

            $stmt = $db->select();

            return $stmt;
        }

        public function editar()
        {

            $db = new Database('endereco');

            $res = $db->update([
                'id_endereco' => $this->id_endereco,
                'cep' => $this->cep,
                'logradouro' => $this->logradouro,
                'numero' => $this->numero,
                'complemento' => $this->complemento,
                'bairro' => $this->bairro,
                'cidade' => $this->cidade,
                'estado' => $this->estado
            ]);

            return $res;
        }

        
    }   