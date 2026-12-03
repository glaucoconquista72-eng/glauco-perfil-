# Entrelinhas — blog

Site de blog responsivo feito com HTML5 semântico, CSS3 (Grid e Flexbox) e JavaScript sem bibliotecas.

## Abrir

Abra `index.html` em um navegador moderno. Para evitar restrições de armazenamento de alguns navegadores ao abrir arquivos locais, inicie um servidor local a partir desta pasta, por exemplo:

```bash
python -m http.server 8000
```

Depois visite `http://localhost:8000`.

## Banco de dados

O projeto usa IndexedDB, um banco de dados embutido no navegador. No primeiro acesso, os seis artigos de demonstração são gravados no object store `artigos`. O formulário “Escreva um novo artigo” valida e grava novos registros; a busca e os filtros consultam os artigos salvos. Os dados ficam no navegador e dispositivo em uso, não em um servidor compartilhado.

## Organização

- `index.html`: estrutura semântica e formulários
- `css/style.css`: identidade visual, layout e regras responsivas
- `js/app.js`: banco IndexedDB, renderização, busca, filtros e validação

## Publicar no GitHub Pages

1. Crie um repositório público no GitHub e envie estes arquivos para a raiz do repositório.
2. Na configuração do repositório, abra **Pages**, escolha **Deploy from a branch**, selecione `main` e a pasta `/ (root)`.
3. Aguarde o endereço do GitHub Pages aparecer na configuração.

As fontes usam Google Fonts; se não houver conexão, o navegador usará a fonte genérica indicada no CSS.

## Como explicar na apresentação

- As tags `header`, `nav`, `main`, `section`, `article` e `footer` identificam as partes da página e ajudam leitores de tela e mecanismos de busca.
- CSS Grid organiza os cartões e o conteúdo principal; media queries mudam as colunas e navegação em telas menores.
- JavaScript escuta eventos de clique, digitação e envio de formulário, atualiza o DOM e valida os dados antes de salvar.
- IndexedDB persiste artigos localmente. Não requer servidor, mas cada navegador possui seu próprio conjunto de dados; para compartilhar posts entre visitantes seria necessário ligar o site a um serviço de banco de dados/API.
