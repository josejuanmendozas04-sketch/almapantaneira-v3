CREATE DATABASE  IF NOT EXISTS `almapantaneira`;
USE `almapantaneira`;
--
-- Table structure for table `usuario`
--

CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `cpf` char(11) UNIQUE NOT NULL,
  `tipo` varchar(100) NOT NULL,
  `telefone` char(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `senha` varchar(255) NOT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `status_usuario` tinyint(4) DEFAULT 1,
   `primeiro_acesso` tinyint(4) DEFAULT 1,
  PRIMARY KEY (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `usuario`
--
INSERT INTO `usuario` (`id_usuario`, `nome`, `cpf`, `tipo`, `telefone`, `email`, `senha`, `status_usuario`, `primeiro_acesso`) VALUES
(1, 'Administrador', '57459566071', 'Presidente', '67988877777', 'admin@gmail.com', '$2y$10$BlpvfdSa8WxA0I4J850WKe/q/CRHjI8so0oFt4ctmFFKhS01yEfZW',1,0),
(2, 'Tesoureiro', '12345678910', 'Tesoureiro', '67999999999', 'thiagoalmeida@live.com', '$2y$10$3YSUADyxB5WseoA0SzVSmOhz1.cbMAw.a6Ju0DsGAl1Iwr7toZiZ2',1,0);

--
-- Table structure for table `endereco`
--

DROP TABLE IF EXISTS `endereco`;
CREATE TABLE `endereco` (
  `id_endereco` int(11) NOT NULL AUTO_INCREMENT,
  `cep` char(8) NOT NULL,
  `logradouro` varchar(150) NOT NULL,
  `numero` varchar(10) NOT NULL,
  `complemento` varchar(150) NOT NULL,
  `bairro` varchar(150) DEFAULT NULL,
  `cidade` varchar(150) DEFAULT NULL,
  `estado` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id_endereco`)
)ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `endereco`
--
INSERT INTO `endereco` VALUES (1,'79095141','Rua Lagoa Dourada',45,'','Lagoa Park','Campo Grande','Mato Grosso do Sul');



DROP TABLE IF EXISTS `categoria_despesa`;
CREATE TABLE `categoria_despesa` (
  `id_categoria_despesa` int(11) NOT NULL AUTO_INCREMENT,
  `descricao` varchar(100) NOT NULL,
  PRIMARY KEY (`id_categoria_despesa`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categoria_despesa`
--
INSERT INTO `categoria_despesa` VALUES (1,'Medicamentos'),(2,'Energia'),(3,'Água');

--
-- Table structure for table `fornecedor`
--

DROP TABLE IF EXISTS `fornecedor`;
CREATE TABLE `fornecedor` (
  `id_fornecedor` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) NOT NULL,
  `razao_social` varchar(150) NOT NULL,
  `cpf_cnpj` char(14) UNIQUE NOT NULL,
  `telefone` char(11) NOT NULL,
  `email` varchar(150) NOT NULL,
  `contato` varchar(100) NOT NULL,
  `id_endereco` int(11) DEFAULT NULL,
  `status_fornecedor` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_fornecedor`),
  KEY `id_endereco` (`id_endereco`),
  CONSTRAINT `fornecedor_ibfk_1` FOREIGN KEY (`id_endereco`) REFERENCES `endereco` (`id_endereco`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `fornecedor`
--
INSERT INTO `fornecedor` VALUES (1,'ATACADAO LTDA','GRUPO ATACADISTA ATACADÃO ','64484408000169','67999999999','atacadao@atacadao.com','Antônio Souza',1,1),
(2,'ASSAI LTDA','ASSAI','95209530000150','67000008787','assai@gmail.com','Vera Lúcia',1,1),
(3, 'AGUAS DE GUARIROBA LTDA', 'ÁGUAS GUARIROBA', '04808990000110', '67999999991', 'contato@aguasguariroba.com.br', 'Carlos Mendes', 1, 1),
(4, 'ENERGISA MS LTDA', 'ENERGISA MATO GROSSO DO SUL', '15413826000150', '67999999992', 'contato@energisa.com.br', 'Mariana Oliveira', 1, 1),
(5, 'FARMACIA POPULAR LTDA', 'FARMÁCIA POPULAR', '12345678000190', '67999999993', 'contato@farmaciapopular.com.br', 'Fernanda Lima', 1, 1),
(6, 'ASSAI ATACADISTA LTDA', 'ASSAÍ ATACADISTA', '06057223000171', '67999999994', 'contato@assai.com.br', 'Vera Lúcia', 1, 1),
(7, 'MERCADO LIVRE LTDA', 'MERCADO LIVRE', '03200750000153', '67999999995', 'contato@mercadolivre.com', 'Roberto Santos', 1, 1);

--
-- Table structure for table `doador`
--

DROP TABLE IF EXISTS `doador`;
CREATE TABLE `doador` (
  `id_doador` int(11) NOT NULL AUTO_INCREMENT,
  `tipo` varchar(50) NOT NULL,
  `nome` varchar(100) DEFAULT NULL,
  `cpf_cnpj` char(14) UNIQUE NOT NULL,
  `contato_empresa` varchar(150) DEFAULT NULL,
  `razao_social` varchar(150) DEFAULT NULL,
  `telefone` char(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `id_endereco` int(11) DEFAULT NULL,
  `status_doador` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_doador`),
  KEY `id_usuario` (`id_usuario`),
  KEY `id_endereco` (`id_endereco`),
  CONSTRAINT `doador_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`),
  CONSTRAINT `doador_ibfk_2` FOREIGN KEY (`id_endereco`) REFERENCES `endereco` (`id_endereco`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `doador`
--
INSERT INTO `doador` VALUES (1,'Pessoa Física','Renato Ribeiro da Silva','91174980079','','','67998798578','renato@gmail.com',1,1,1);
INSERT INTO `doador` VALUES
(2, 'Pessoa Física', 'Mariana Oliveira Santos', '12345678901', '', '', '67991234567', 'mariana@gmail.com', 1, 1, 1),
(3, 'Pessoa Física', 'Carlos Eduardo Ferreira', '23456789012', '', '', '67992345678', 'carlos@gmail.com', 1, 1, 1),
(4, 'Pessoa Jurídica', 'Instituto Solidariedade Pantanal', '12345678000195', '', '', '6732345678', 'contato@solidariedadepantanal.org.br', 1, 1, 1);

--
-- Table structure for table `projeto`
--

DROP TABLE IF EXISTS `tipo_projeto`;

CREATE TABLE `tipo_projeto` (
  `id_tipo_projeto` int(11) NOT NULL AUTO_INCREMENT,
  `descricao` varchar(100) NOT NULL,
  PRIMARY KEY (`id_tipo_projeto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `tipo_projeto` (`descricao`) VALUES ('Saúde'),('Assistência Social'),('Educação'),('Pesquisa Médica');

DROP TABLE IF EXISTS `projeto`;
CREATE TABLE `projeto` (
  `id_projeto` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `responsavel` varchar(100) NOT NULL,
  `local_projeto` varchar(100) NOT NULL,
  `tipo_projeto` varchar(100) NOT NULL,
  `valor_projeto` decimal(10,2) NOT NULL,
  `data_inicio` date NOT NULL,
  `data_termino` date NOT NULL,
  `andamento` enum('Em planejamento','Em andamento','Concluído') DEFAULT 'Em planejamento',
  `descricao` tinytext DEFAULT NULL,
  `status_projeto` tinyint(1) NOT NULL DEFAULT 1,
  `id_usuario` int(11) DEFAULT NULL,
  PRIMARY KEY (`id_projeto`),
  KEY `id_usuario` (`id_usuario`),
  CONSTRAINT `projeto_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `projeto`
--
INSERT INTO `projeto` VALUES (1,'Fazenda São João','Lonardo','Corumbá','Atendimento Médico',5000.00,'2026-09-18','2026-09-18','Concluído','Neste projeto iremos realizar atendimentos aos ribeirinhos',1,1);


DROP TABLE IF EXISTS `despesa_comprovante`;
DROP TABLE IF EXISTS `despesa`;
CREATE TABLE `despesa` (
  `id_despesa` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `data_vencimento` date NOT NULL,
  `descricao` varchar(100) NOT NULL,
  `valor` decimal(10,2) NOT NULL,
  `forma_pagamento` varchar(100) NOT NULL,
  `anexo_nota` varchar(255) DEFAULT NULL,
  `status_despesa` tinyint(1) NOT NULL DEFAULT 1,
  `paga` tinyint(1) NOT NULL DEFAULT 0,
  `data_pagamento` date DEFAULT NULL,
  `valor_pago` decimal(10,2) DEFAULT NULL,
  `data_conciliacao` datetime DEFAULT NULL,
  `id_usuario_conciliacao` int(11) DEFAULT NULL,
  `data_lancamento` datetime DEFAULT current_timestamp(),
  `id_categoria_despesa` int(11) DEFAULT NULL,
  `tipo_despesa` varchar(20) NOT NULL DEFAULT 'Variável',
  `id_fornecedor` int(11) DEFAULT NULL,
   `id_projeto` int(11) DEFAULT NULL,
  PRIMARY KEY (`id_despesa`),
  KEY `id_fornecedor` (`id_fornecedor`),
  KEY `id_categoria_despesa` (`id_categoria_despesa`),
  KEY `id_usuario_conciliacao` (`id_usuario_conciliacao`),
  CONSTRAINT `despesa_ibfk_1` FOREIGN KEY (`id_fornecedor`) REFERENCES `fornecedor` (`id_fornecedor`),
  CONSTRAINT `despesa_ibfk_2` FOREIGN KEY (`id_categoria_despesa`) REFERENCES `categoria_despesa` (`id_categoria_despesa`),
  CONSTRAINT `despesa_ibfk_3` FOREIGN KEY (`id_usuario_conciliacao`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
--
-- Dumping data for table `despesa`
--
INSERT INTO `despesa` (id_despesa, nome, data_vencimento, descricao,valor,forma_pagamento,anexo_nota,status_despesa,data_lancamento,id_categoria_despesa,tipo_despesa,id_fornecedor,id_projeto) 
VALUES (1,'Remédios','2026-10-02','Compra de Remédios para atendimento',7000.00,'Boleto','/almapantaneira/app/uploads/comprovantes/doc-despesa-6abfb309201e1.jpg',1,'2026-10-02',1,'Variável',1,1);

INSERT INTO `despesa` (id_despesa, nome, data_vencimento, descricao,valor,forma_pagamento,anexo_nota,status_despesa,data_lancamento,id_categoria_despesa,tipo_despesa,id_fornecedor,id_projeto) 
VALUES (2,'Conta de Luz','2026-10-02','Pagamento',599.00,'Boleto','/almapantaneira/app/uploads/comprovantes/doc-despesa-6abfb309201e1.jpg',1,'2026-10-02',2,'Fixa',1,1);

INSERT INTO `despesa` (id_despesa, nome, data_vencimento, descricao,valor,forma_pagamento,anexo_nota,status_despesa,data_lancamento,id_categoria_despesa,tipo_despesa,id_fornecedor,id_projeto) 
VALUES (3,'Conta de Água','2026-10-02','Pagamento',250.00,'Boleto','/almapantaneira/app/uploads/comprovantes/doc-despesa-6abfb309201e1.jpg',1,'2026-10-02',3,'Fixa',1,1);

CREATE TABLE `despesa_comprovante` (
  `id_comprovante` int(11) NOT NULL AUTO_INCREMENT,
  `id_despesa` int(11) NOT NULL,
  `arquivo` varchar(255) NOT NULL,
  PRIMARY KEY (`id_comprovante`),
  KEY `id_despesa` (`id_despesa`),
  CONSTRAINT `despesa_comprovante_ibfk_1` FOREIGN KEY (`id_despesa`) REFERENCES `despesa` (`id_despesa`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `despesa_comprovante` (id_despesa, arquivo) VALUES
(1,'uploads/comprovantes/doc-despesa-6abfb309201e1.jpg'),
(2,'uploads/comprovantes/doc-despesa-6abfb309201e1.jpg'),
(3,'uploads/comprovantes/doc-despesa-6abfb309201e1.jpg');

--
-- Table structure for table `doacao`
--

DROP TABLE IF EXISTS `tipo_doacao`;
CREATE TABLE `tipo_doacao` (
  `id_tipo_doacao` int(11) NOT NULL AUTO_INCREMENT,
  `descricao` varchar(100) NOT NULL,
  PRIMARY KEY (`id_tipo_doacao`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `tipo_doacao` VALUES (1,'Financeira');

DROP TABLE IF EXISTS `doacao_comprovante`;
DROP TABLE IF EXISTS `doacao`;
CREATE TABLE `doacao` (
  `id_doacao` int(11) NOT NULL AUTO_INCREMENT,
  `tipo` varchar(150) NOT NULL,
  `descricao` tinytext DEFAULT NULL,
  `valor` decimal(10,2) NOT NULL,
  `forma_pagamento` varchar(50) NOT NULL,
  `data_doacao` date NOT NULL,
  `id_doador` int(11) DEFAULT NULL,
  `id_projeto` int(11) DEFAULT NULL,
  `data_cadastro` datetime DEFAULT current_timestamp(),
  `status_doacao` tinyint(1) NOT NULL DEFAULT 1,
  `conciliada` tinyint(1) NOT NULL DEFAULT 0,
  `data_conciliacao` datetime DEFAULT NULL,
  `id_usuario_conciliacao` int(11) DEFAULT NULL,
  PRIMARY KEY (`id_doacao`),
  KEY `id_doador` (`id_doador`),
  KEY `id_projeto` (`id_projeto`),
  KEY `id_usuario_conciliacao` (`id_usuario_conciliacao`),
  CONSTRAINT `doacao_ibfk_1` FOREIGN KEY (`id_doador`) REFERENCES `doador` (`id_doador`),
  CONSTRAINT `doacao_ibfk_2` FOREIGN KEY (`id_projeto`) REFERENCES `projeto` (`id_projeto`),
  CONSTRAINT `doacao_ibfk_3` FOREIGN KEY (`id_usuario_conciliacao`) REFERENCES `usuario` (`id_usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `doacao`
--
INSERT INTO `doacao` VALUES (1,'Financeira','Novo doador',3200.00,'Dinheiro','2026-09-07',1,1,now(),1,0,NULL,NULL);

CREATE TABLE `doacao_comprovante` (
  `id_comprovante` int(11) NOT NULL AUTO_INCREMENT,
  `id_doacao` int(11) NOT NULL,
  `arquivo` varchar(255) NOT NULL,
  PRIMARY KEY (`id_comprovante`),
  KEY `id_doacao` (`id_doacao`),
  CONSTRAINT `doacao_comprovante_ibfk_1` FOREIGN KEY (`id_doacao`) REFERENCES `doacao` (`id_doacao`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

SELECT * FROM fornecedor;