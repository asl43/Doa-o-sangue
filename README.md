# 🩸 Rede de Doadores de Sangue — PWA + Chat em Tempo Real

## O que é?
Aplicativo PWA (instalável no celular) para conectar doadores de sangue com pacientes, com **chat anônimo em tempo real** entre dois dispositivos.

---

## Funcionalidades
- ✅ Cadastro de doadores (com código anônimo gerado)
- ✅ Registro de pacientes (com código anônimo gerado)
- ✅ Chat em tempo real (WebSocket) entre dois dispositivos
- ✅ Anonimato total — nenhum dado pessoal é trocado no chat
- ✅ Indicador de "digitando..."
- ✅ Reconexão automática
- ✅ Histórico da sessão
- ✅ Instalável como PWA (Android/iOS/Desktop)
- ✅ Funciona offline (Service Worker)

---

## Como rodar

### Pré-requisitos
- Node.js 18+

### Instalação
```bash
npm install
npm start
```

O servidor sobe em **http://localhost:3000**

---

## Como usar o chat anônimo

1. **Doador** se cadastra → recebe código ex: `KR4MX2`
2. **Responsável pelo paciente** acessa a lista de doadores, clica em "Chat anônimo"
3. OU qualquer pessoa digita o código na tela inicial e entra na sala
4. Os dois estão conectados em tempo real sem revelar dados pessoais

---

## Deploy em produção

### Opção 1 — Railway (gratuito)
1. Faça upload do projeto no GitHub
2. Acesse railway.app → New Project → Deploy from GitHub
3. A URL gerada será acessível de qualquer dispositivo

### Opção 2 — Render.com (gratuito)
1. Suba o projeto no GitHub
2. render.com → New Web Service → selecione o repo
3. Build: `npm install` | Start: `node server.js`

### Opção 3 — VPS próprio
```bash
# Com PM2
npm install -g pm2
pm2 start server.js --name doadores
pm2 save
```

---

## Estrutura de arquivos
```
doadores/
├── server.js          ← Backend Node.js + WebSocket
├── package.json
└── public/
    ├── index.html     ← Frontend PWA completo
    ├── manifest.json  ← Configurações PWA
    ├── sw.js          ← Service Worker (offline)
    └── icons/
        ├── icon-192.png
        └── icon-512.png
```

---

## Privacidade
- Mensagens existem apenas em memória RAM do servidor
- Ao reiniciar o servidor, todas as mensagens são apagadas
- Nenhuma mensagem é gravada em banco de dados
- Os dados de cadastro (nome, tipo sanguíneo, cidade) ficam em memória — para persistência, adicione MongoDB/PostgreSQL

---

## Instalar como PWA no celular

### Android (Chrome)
1. Abra o app no Chrome
2. Toque nos 3 pontos → "Adicionar à tela inicial"

### iPhone (Safari)
1. Abra no Safari
2. Toque em Compartilhar → "Adicionar à Tela de Início"
