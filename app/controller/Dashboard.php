<?php

require_once __DIR__ . '/../model/Database.php';

class Dashboard
{
    private const MESES_POR_PERIODO = [
        'mes'     => 1,
        '3_meses' => 3,
        '6_meses' => 6,
        'ano'     => 12
    ];

    public function dados($filtros)
    {
        [$inicio, $fim] = $this->intervalo($filtros);
        [$inicioAnterior, $fimAnterior] = $this->intervaloAnterior($inicio, $fim, $filtros['periodo'] ?? '');
        $idProjeto = (int) ($filtros['projeto'] ?? 0);

        $receitasMes = $this->receitasPorMes($inicio, $fim, $idProjeto);
        $despesasMes = $this->despesasPorMes($inicio, $fim, $idProjeto);

        $receitas = array_sum($receitasMes);
        $despesas = array_sum($despesasMes);
        $pendentes = $this->doacoesPendentes($idProjeto);

        return [
            'periodo' => ['inicio' => $inicio, 'fim' => $fim],
            'resumo' => [
                'receitas'          => $receitas,
                'despesas'          => $despesas,
                'saldo'             => $receitas - $despesas,
                'receitas_anterior' => array_sum($this->receitasPorMes($inicioAnterior, $fimAnterior, $idProjeto)),
                'despesas_anterior' => array_sum($this->despesasPorMes($inicioAnterior, $fimAnterior, $idProjeto)),
                'pendentes_qtd'     => (int) $pendentes['qtd'],
                'pendentes_valor'   => (float) $pendentes['valor']
            ],
            'mensal'             => $this->montarMensal($inicio, $fim, $receitasMes, $despesasMes),
            'despesas_categoria' => $this->despesasPorCategoria($inicio, $fim, $idProjeto),
            'receitas_projeto'   => $this->receitasPorProjeto($inicio, $fim, $idProjeto)
        ];
    }

    public function listarProjetos()
    {
        $db = new Database('projeto');
        $res = $db->execute('SELECT id_projeto, nome FROM projeto ORDER BY status_projeto DESC, nome');
        return $res ? $res->fetchAll(PDO::FETCH_ASSOC) : [];
    }

    private function intervalo($filtros)
    {
        $periodo = $filtros['periodo'] ?? '6_meses';

        if ($periodo === 'personalizado') {
            $inicio = $this->dataValida($filtros['data_inicio'] ?? '') ? $filtros['data_inicio'] : null;
            $fim = $this->dataValida($filtros['data_fim'] ?? '') ? $filtros['data_fim'] : null;

            if ($inicio || $fim) {
                $inicio = $inicio ?? date('Y-m-01', strtotime($fim));
                $fim = $fim ?? date('Y-m-d');
                return $inicio <= $fim ? [$inicio, $fim] : [$fim, $inicio];
            }

            $periodo = '6_meses';
        }

        $meses = self::MESES_POR_PERIODO[$periodo] ?? 6;
        $inicio = date('Y-m-01', strtotime('first day of -' . ($meses - 1) . ' month'));

        return [$inicio, date('Y-m-t')];
    }

    private function intervaloAnterior($inicio, $fim, $periodo)
    {
        if (isset(self::MESES_POR_PERIODO[$periodo])) {
            $meses = self::MESES_POR_PERIODO[$periodo];
            $inicioAnterior = date('Y-m-01', strtotime($inicio . ' -' . $meses . ' month'));
            $fimAnterior = date('Y-m-d', strtotime($inicio . ' -1 day'));
            return [$inicioAnterior, $fimAnterior];
        }

        $dias = (int) round((strtotime($fim) - strtotime($inicio)) / 86400) + 1;
        $fimAnterior = date('Y-m-d', strtotime($inicio . ' -1 day'));
        $inicioAnterior = date('Y-m-d', strtotime($fimAnterior . ' -' . ($dias - 1) . ' day'));

        return [$inicioAnterior, $fimAnterior];
    }

    private function receitasPorMes($inicio, $fim, $idProjeto)
    {
        $sql = 'SELECT SUBSTR(data_doacao, 1, 7) AS mes, SUM(valor) AS total
                FROM doacao
                WHERE status_doacao = 1 AND conciliada = 1
                  AND data_doacao >= ? AND data_doacao < ?';
        $params = [$inicio, $this->diaSeguinte($fim)];

        if ($idProjeto > 0) {
            $sql .= ' AND id_projeto = ?';
            $params[] = $idProjeto;
        }

        return $this->somasPorMes($sql . ' GROUP BY SUBSTR(data_doacao, 1, 7)', $params, 'doacao');
    }

    private function despesasPorMes($inicio, $fim, $idProjeto)
    {
        $sql = 'SELECT SUBSTR(data_pagamento, 1, 7) AS mes, SUM(COALESCE(valor_pago, valor)) AS total
                FROM despesa
                WHERE status_despesa = 1 AND paga = 1
                  AND data_pagamento >= ? AND data_pagamento < ?';
        $params = [$inicio, $this->diaSeguinte($fim)];

        if ($idProjeto > 0) {
            $sql .= ' AND id_projeto = ?';
            $params[] = $idProjeto;
        }

        return $this->somasPorMes($sql . ' GROUP BY SUBSTR(data_pagamento, 1, 7)', $params, 'despesa');
    }

    private function somasPorMes($sql, $params, $tabela)
    {
        $db = new Database($tabela);
        $res = $db->execute($sql, $params);
        $somas = [];

        foreach ($res ? $res->fetchAll(PDO::FETCH_ASSOC) : [] as $linha) {
            $somas[$linha['mes']] = (float) $linha['total'];
        }

        return $somas;
    }

    private function montarMensal($inicio, $fim, $receitasMes, $despesasMes)
    {
        $mensal = [];
        $mes = substr($inicio, 0, 7);
        $ultimo = substr($fim, 0, 7);

        while ($mes <= $ultimo) {
            $mensal[] = [
                'mes'      => $mes,
                'receitas' => $receitasMes[$mes] ?? 0,
                'despesas' => $despesasMes[$mes] ?? 0
            ];
            $mes = date('Y-m', strtotime($mes . '-01 +1 month'));
        }

        return $mensal;
    }

    private function despesasPorCategoria($inicio, $fim, $idProjeto)
    {
        $sql = "SELECT COALESCE(c.descricao, 'Sem categoria') AS categoria, SUM(COALESCE(d.valor_pago, d.valor)) AS total
                FROM despesa d
                LEFT JOIN categoria_despesa c ON c.id_categoria_despesa = d.id_categoria_despesa
                WHERE d.status_despesa = 1 AND d.paga = 1
                  AND d.data_pagamento >= ? AND d.data_pagamento < ?";
        $params = [$inicio, $this->diaSeguinte($fim)];

        if ($idProjeto > 0) {
            $sql .= ' AND d.id_projeto = ?';
            $params[] = $idProjeto;
        }

        $sql .= " GROUP BY COALESCE(c.descricao, 'Sem categoria') ORDER BY total DESC";

        return $this->listaComTotal($sql, $params, 'despesa', 'categoria');
    }

    private function receitasPorProjeto($inicio, $fim, $idProjeto)
    {
        $sql = "SELECT COALESCE(p.nome, 'Sem projeto') AS projeto, SUM(d.valor) AS total
                FROM doacao d
                LEFT JOIN projeto p ON p.id_projeto = d.id_projeto
                WHERE d.status_doacao = 1 AND d.conciliada = 1
                  AND d.data_doacao >= ? AND d.data_doacao < ?";
        $params = [$inicio, $this->diaSeguinte($fim)];

        if ($idProjeto > 0) {
            $sql .= ' AND d.id_projeto = ?';
            $params[] = $idProjeto;
        }

        $sql .= " GROUP BY COALESCE(p.nome, 'Sem projeto') ORDER BY total DESC";

        return $this->listaComTotal($sql, $params, 'doacao', 'projeto');
    }

    private function listaComTotal($sql, $params, $tabela, $campo)
    {
        $db = new Database($tabela);
        $res = $db->execute($sql, $params);

        return array_map(function ($linha) use ($campo) {
            return [$campo => $linha[$campo], 'total' => (float) $linha['total']];
        }, $res ? $res->fetchAll(PDO::FETCH_ASSOC) : []);
    }

    private function doacoesPendentes($idProjeto)
    {
        $sql = 'SELECT COUNT(*) AS qtd, COALESCE(SUM(valor), 0) AS valor
                FROM doacao
                WHERE status_doacao = 1 AND conciliada = 0';
        $params = [];

        if ($idProjeto > 0) {
            $sql .= ' AND id_projeto = ?';
            $params[] = $idProjeto;
        }

        $db = new Database('doacao');
        $res = $db->execute($sql, $params);
        $linha = $res ? $res->fetch(PDO::FETCH_ASSOC) : false;

        return $linha ?: ['qtd' => 0, 'valor' => 0];
    }

    private function diaSeguinte($data)
    {
        return date('Y-m-d', strtotime($data . ' +1 day'));
    }

    private function dataValida($data)
    {
        $convertida = DateTime::createFromFormat('!Y-m-d', (string) $data);
        return $convertida && $convertida->format('Y-m-d') === $data;
    }
}
