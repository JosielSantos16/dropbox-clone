# Sistema Web Integrado - Projeto Final

## Descrição
Este projeto é um site que tenta fazer o que o dropbox faz. O sistema possui backend em Node.js/Express com PostgreSQL para armazenamento de metadados dos arquivos, e frontend em HTML/JavaScript consumindo a API.

No repositório, há também uma pasta doc contendo:

Diagrama de componentes

Documento de visão de projeto (DVP)

Outros artefatos do desenvolvimento

---

## Tecnologias
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Banco de dados: PostgreSQL
- WebSocket: Socket.IO
- Gerenciamento de arquivos: Multer, FS

---

## Pré-requisitos
Antes de executar o projeto, você precisa ter instalado:
- Node.js (versão >= 20)
- Node.js (versão >= 20)
- Criar um banco de dados chamado dropbox
- Criar a tabela files no PostgreSQL:

CREATE TABLE files (
  id SERIAL PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  originalname VARCHAR(255) NOT NULL,
  mimetype VARCHAR(50),
  size BIGINT,
  parent VARCHAR(255) DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);


---

## Como Executar o Projeto

### 1. Backend
1. Entre na pasta do backend:
```bash
cd backend
```
2. Instale as dependências:
```bash
npm install
```
3. Configure a conexão com o banco de dados:
- Crie um banco PostgreSQL, por exemplo: `campanha`
- Configure o arquivo `db.js` ou `.env`:
```env
DATABASE_URL=postgresql://postgres:senha@localhost:5432/campanha
```
4. Inicie o servidor:
```bash
npm start
```
O backend estará rodando em `http://localhost:3001`.

---

### 2. Frontend
1. Entre na pasta do frontend:
```bash
cd frontend
```
2. Instale as dependências:
```bash
npm install
```
3. Inicie o frontend:
```bash
npm start
```
O frontend estará disponível em `http://localhost:3000`.

---

## Funcionalidades
1. Cadastro de registros no sistema
2. Listagem de todos os registros cadastrados
3. Atualização de registros existentes
4. Exclusão de registros
5. Integração completa entre frontend e backend via API REST
6. Interface responsiva para desktop e mobile

---

## Como Usar
1. Abra o navegador em `http://localhost:3000`.
2. Navegue pelo sistema para testar as funcionalidades:
   - Adicionar registros
   - Listar registros
   - Editar registros
   - Excluir registros
3. Para testar o backend diretamente, utilize **Postman** ou **Insomnia**.

---

## Documentação
Na pasta `doc/` você encontra:
- **DVP.pdf**: Documento de Visão do Projeto  
- **diagrama_componentes.pdf**: Diagrama de Componentes

---

## Autores
- **Josiel Santos** - Desenvolvedor principal

---

## Observações
- Certifique-se que o PostgreSQL esteja ativo antes de iniciar o backend.
- As portas padrão são `3000` (frontend) e `3001` (backend). Ajuste caso necessário.

---

## Licença
Projeto desenvolvido para fins acadêmicos, sem licença comercial.