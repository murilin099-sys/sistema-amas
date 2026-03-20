# AMAS – Associação Municipal de São Sebastião

Sistema web institucional e de gestão desenvolvido com HTML, CSS e JavaScript puro.

## Como usar

Abra o arquivo `index.html` no navegador. Não é necessário servidor.

---

## Credenciais de acesso

| Perfil | Usuário | Senha |
|---|---|---|
| Administrador | 000.000.000-00 | admin123 |
| Associado | 111.111.111-11 | 123456 |
| Associado | 222.222.222-22 | 123456 |
| Associado (1º login) | 333.333.333-33 | 123456 |
| Empresário | empresa | empresa123 |

---

## Estrutura do projeto

```
amas/
├── index.html          ← Site institucional
├── admin.html          ← Painel do administrador
├── associado.html      ← Área do associado
├── empresario.html     ← Portal do empresário
├── css/
│   ├── style.css       ← Estilos do site institucional
│   ├── admin.css       ← Estilos do painel admin
│   └── associado.css   ← Estilos da área do associado
├── js/
│   ├── main.js         ← Lógica do site (tema, login, formulário)
│   ├── admin.js        ← Lógica administrativa (CRUD, gráficos)
│   └── associado.js    ← Lógica do associado (contribuições, senha)
└── README.md
```

---

## Funcionalidades

### Site Institucional
- Navbar fixa com menu de navegação
- Botão de alternância Dark/Light mode
- Hero com animações e formas flutuantes
- Estatísticas da associação
- Seção Sobre com missão, visão e valores
- Seção de Benefícios com cards interativos
- Formulário de solicitação de associação com validação
- Scroll reveal nas seções
- Modal de login com 3 perfis

### Painel do Administrador
- Dashboard com 4 métricas principais
- Gráfico de pizza (situação dos associados)
- Gráfico de barras (arrecadação mensal) — Chart.js
- CRUD completo de associados
- Busca por CPF ou nome
- Controle financeiro com análise de comprovantes
- Aprovação / revisão / rejeição de contribuições com mensagens
- Gestão de solicitações de associação (aprovar/rejeitar)
- Relatórios completos

### Área do Associado
- Troca de senha obrigatória no 1º login
- Visualização de dados pessoais
- Envio de comprovante mensal (valor + arquivo)
- Histórico de contribuições com status e mensagens do admin
- Alternância de tema

### Portal do Empresário
- Consulta por CPF
- Resultado com nome, status e indicação de benefício liberado ou não
- Histórico de consultas da sessão
- Data e hora de cada consulta

---

## Tecnologias

- **HTML5** — estrutura semântica
- **CSS3** — variáveis CSS, Grid, Flexbox, animações, Dark/Light mode
- **JavaScript** — vanilla, sem frameworks
- **localStorage** — persistência de dados entre sessões
- **Chart.js** (CDN) — gráficos administrativos
- **Google Fonts** — Playfair Display + DM Sans

---

## Paleta de cores

| Cor | Código |
|---|---|
| Azul principal | #1B1F55 |
| Azul médio | #4D53A0 |
| Azul destaque | #131B80 |
| Cinza azulado | #4C4F75 |
| Cinza claro | #6C6E84 |
| Cinza escuro | #2A2A33 |

---

## Regras de negócio implementadas

1. CPF não pode se repetir no cadastro
2. Apenas o administrador cadastra associados oficialmente
3. Associado troca a senha obrigatoriamente no primeiro login
4. Cada contribuição fica registrada no histórico permanentemente
5. Empresário apenas consulta dados, sem alterar nada
6. Situação "Regular" é necessária para liberar benefícios
