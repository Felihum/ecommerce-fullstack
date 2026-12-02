# Ornitolivros

O **Ornitolivros** é uma plataforma de comercialização e leitura de livros digitais. A aplicação é dividida em duas partes principais: um frontend desenvolvido em React e um backend desenvolvido em NestJS.

O backend utiliza Docker para orquestrar os serviços necessários ao funcionamento da aplicação, incluindo banco de dados, armazenamento de arquivos e processamento de tarefas em segundo plano.

## Tecnologias utilizadas

### Frontend

- **React** – Biblioteca utilizada para construção da interface.
- **TypeScript** – Tipagem estática para JavaScript.
- **Node.js e npm** – Ambiente de execução e gerenciamento de dependências.

### Backend

- **NestJS** – Framework utilizado para construção da API REST.
- **TypeScript** – Linguagem utilizada no desenvolvimento.
- **TypeORM** – ORM para comunicação com o banco de dados.
- **PostgreSQL** – Banco de dados relacional.
- **LocalStack** – Emulação local de serviços AWS, utilizado para armazenamento de arquivos no S3.
- **Docker e Docker Compose** – Containerização e orquestração dos serviços.
- **Node.js e pnpm** – Ambiente de execução e gerenciamento de dependências.

## Requisitos

Antes de executar o projeto, certifique-se de possuir as seguintes ferramentas instaladas:

| Tecnologia | Finalidade |
|---|---|
| Node.js | Execução do frontend e backend |
| npm | Gerenciamento das dependências do frontend |
| pnpm | Gerenciamento das dependências do backend |
| Docker | Execução dos containers |
| Docker Compose | Orquestração dos serviços |

Recomenda-se utilizar versões compatíveis com as dependências definidas nos arquivos `package.json` de cada aplicação.

## Estrutura do projeto

O repositório está organizado em duas aplicações independentes:

```text
ornitolivros/
├── app/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   └── ...
│
└── api/
    ├── src/
    ├── docker-compose.yml
    ├── package.json
    ├── package-lock.json
    └── ...
```

## Como executar o projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/Felihum/ecommerce-fullstack.git
cd ecommerce-fullstack
```

### 2. Executar o backend

O backend utiliza Docker Compose para inicializar os serviços necessários à aplicação.

Entre no diretório do backend:

```bash
cd api
```

Instale as dependências:

```bash
pnpm install
```

Configure as variáveis de ambiente necessárias, utilizando o arquivo `.env.example` como referência. (Por questão de facilidade na apresentação do projeto, os valores que estão no .env.example são os valores reais a serem colocados no .env).

Em seguida, inicialize os containers:

```bash
docker compose up --build -d
```

Esse comando inicializa os seguintes serviços:

| Serviço | Descrição |
|---|---|
| API | Aplicação backend desenvolvida em NestJS |
| PostgreSQL | Banco de dados relacional |
| LocalStack | Serviço de armazenamento de arquivos compatível com S3 |
| Worker | Serviço responsável pelo processamento de tarefas em segundo plano |


**Observação:** Os containers podem ser inicializados e executados independentemente do frontend. Entretanto, para utilizar todas as funcionalidades da plataforma, é necessário que a API esteja disponível.

### 3. Popular o banco de dados com livros (Seed)
Após inicializar os serviços do backend, é possível executar o script de seed para cadastrar os livros iniciais da plataforma.

O seed realiza automaticamente as seguintes operações:

1. Lê os dados dos livros definidos no arquivo assets/products.json.

2. Localiza os arquivos correspondentes de cada livro dentro da pasta assets.

3. Realiza o upload das imagens e dos arquivos EPUB para o bucket S3, utilizando o LocalStack.

4. Cadastra os produtos no PostgreSQL, armazenando as URLs dos arquivos enviados.

Para executar o seed, acesse o diretório api e execute:

```bash
pnpm seed:products
```

Importante: o LocalStack e o PostgreSQL devem estar em execução antes da execução do seed. Como o script é executado diretamente na máquina local, a configuração do endpoint S3 deve utilizar http://localhost:4566, em vez do hostname interno http://localstack:4566 utilizado pelos containers Docker.

### 4. Executar o frontend

O frontend é executado diretamente na máquina local, sem a necessidade de Docker.

Em outro terminal, acesse o diretório do frontend:

```bash
cd app
```

Instale as dependências:

```bash
npm install
```

Configure as variáveis de ambiente necessárias para a comunicação com o backend, caso aplicável.

Inicie a aplicação:

```bash
npm start
```

Após a inicialização, o React disponibilizará a aplicação no endereço:

```text
http://localhost:3000
```

## Configuração do ambiente

Cada aplicação possui suas próprias configurações de ambiente.

### Backend

O backend necessita de configurações relacionadas a:

- Conexão com o PostgreSQL.
- Configuração do LocalStack.
- Nome do bucket S3.
- Credenciais e região AWS utilizadas pelo LocalStack.
- Configurações de autenticação e JWT.
- Configurações de comunicação entre os serviços.

### Frontend

O frontend necessita da configuração do endereço da API backend para realizar as requisições HTTP.

Consulte os arquivos de configuração de cada aplicação para identificar todas as variáveis obrigatórias ou apenas copie o conteúdo do .env.example para o respectivo .env.

## Arquitetura de execução

A aplicação utiliza uma estratégia de execução híbrida:

- O frontend React é executado diretamente na máquina local.
- O backend NestJS é executado em um container Docker.
- O PostgreSQL é executado em um container independente.
- O LocalStack fornece os serviços de armazenamento S3 localmente.
- O Worker é executado em um container separado, responsável pelo processamento de tarefas agendadas e operações em segundo plano.

Dessa forma, os serviços de infraestrutura permanecem isolados e organizados, enquanto o frontend pode ser executado de maneira independente.
