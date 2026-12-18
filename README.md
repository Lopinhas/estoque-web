# 🖥️ Estoque Web — interface do controle de estoque

Interface web em **HTML, CSS e JavaScript puro** (sem frameworks) para o controle de estoque: dashboard com resumo, listagem de produtos, busca, cadastro, entrada/saída de itens e destaque visual para produtos em nível de reposição.

> Projeto de estudo/portfólio. Consome a API do projeto irmão [api-estoque-flask](https://github.com/Lopinhas/api-estoque-flask); se a API estiver desligada, entra automaticamente em **modo demonstração** com `localStorage`, então a página funciona sozinha como portfólio.

## O que faz

- **Dashboard**: total de produtos, itens em estoque, itens em nível de reposição e valor total em estoque
- **Busca** instantânea por nome ou SKU
- **Cadastro** de produto com validação (inclusive SKU duplicado)
- **Entrada/saída** de estoque direto na tabela, com bloqueio de saída sem saldo
- **Situação visual**: selo verde "OK" ou vermelho "Repor" conforme o estoque mínimo
- Layout responsivo para celular

## Tecnologias

- HTML5 semântico · CSS puro (variáveis, grid, media query) · JavaScript (fetch API, async/await, DOM)

## Como rodar

**Opção 1 — só a interface (modo demonstração):**
abra o arquivo `index.html` no navegador, ou sirva a pasta:

```bash
python -m http.server 8000
# acesse http://127.0.0.1:8000
```

**Opção 2 — com a API de verdade:**
suba antes o projeto [api-estoque-flask](https://github.com/Lopinhas/api-estoque-flask) (`python run.py`, porta 5000) e depois abra esta página. O cabeçalho mostra "Conectado à API" quando a integração está ativa.

## Estrutura

```
estoque-web/
├── index.html    # estrutura da página
├── css/style.css # estilos e responsividade
└── js/app.js     # lógica: API/fetch, fallback localStorage, renderização
```

## O que este projeto demonstra

- Consumo de API REST com `fetch` e tratamento de erro
- Manipulação de DOM e renderização a partir de estado
- Fallback elegante quando o back-end não está disponível
- HTML semântico e acessibilidade básica (labels, aria-label, foco)

## Próximos passos (estudo)

- [ ] Tela de histórico de movimentações
- [ ] Edição de produto na tabela
- [ ] Publicar no GitHub Pages

---

Feito por [Lucas Pereira Lopes](https://github.com/Lopinhas) · Estudante de Engenharia de Software
