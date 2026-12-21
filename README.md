# componentes

Diálogo, abas, combobox e avisos como web components: teclado completo, ARIA e tema por variáveis CSS. Sem dependências e sem build.

**[Ver no ar](https://asafedev-br.github.io/componentes/)**

![Combobox aberto e, ao lado, o painel com a descrição para leitor de tela](docs/captura.png)

## O que resolve

Esses quatro controles costumam ser feitos com `div` e clique, e quem usa teclado ou leitor de tela fica de fora. Aqui o HTML continua sendo seu; o componente acrescenta o comportamento.

A página tem um painel lateral que mostra as teclas pressionadas e uma aproximação do que um leitor de tela receberia.

## Como usar

Copie a pasta `src/` e `css/componentes.css`.

```html
<link rel="stylesheet" href="css/componentes.css">
<script type="module" src="src/index.js"></script>

<c-tabs>
  <div data-list aria-label="Plano"><button>Um</button><button>Dois</button></div>
  <section>Primeiro painel</section>
  <section>Segundo painel</section>
</c-tabs>

<c-dialog>
  <button data-open>Abrir</button>
  <dialog><h2>Título</h2><button data-close>Fechar</button></dialog>
</c-dialog>

<c-combobox name="cidade">
  <label>Cidade</label>
  <input>
  <ul><li data-value="jp">João Pessoa</li></ul>
</c-combobox>

<c-toaster></c-toaster>
```

```js
document.querySelector("c-toaster").show({ message: "Salvo", action: { label: "Desfazer", run: desfazer } });
```

| Componente | Teclado | Evento |
|---|---|---|
| `c-tabs` | setas, Home, End; atributo `manual` exige Enter | `c-change` (índice) |
| `c-dialog` | Esc fecha, foco volta a quem abriu | `c-close` (valor de `data-close`) |
| `c-combobox` | setas, Alt+↓, Enter, Esc | `c-change` (valor) |
| `c-toaster` | Tab até o aviso, Esc dispensa | não tem |

## Como rodar

```bash
npm install
npm start               # servidor local
npm run test:coverage   # testes com cobertura
```

## Decisões

| Decisão | Motivo |
|---|---|
| Sem Shadow DOM | `aria-controls`, `aria-labelledby` e `aria-activedescendant` não atravessam a fronteira da sombra, e o seu CSS vale normalmente. |
| `<dialog>` nativo | Prender o foco e inativar o fundo é trabalho do navegador, que faz melhor que um script. |
| Busca sem acentos | Quem digita "joao" procura "João". |
| Erros e avisos com ação não somem sozinhos | Tempo curto demais impede a leitura e o desfazer. |
| Regiões `status` e `alert` criadas antes da primeira mensagem | Região criada junto com o texto costuma não ser anunciada. |
| `[hidden]` reforçado no CSS do componente | Um `display` da página reexibia painéis escondidos. |

## Limites honestos

- **Não foi testado com leitor de tela real** (NVDA, JAWS, VoiceOver). O ARIA segue os padrões do WAI-ARIA, e o painel da página é só uma aproximação.
- Navegador real: apenas Chrome para desktop. Firefox, Safari e toque não foram testados.
- Os filhos precisam existir quando o componente é registrado; `<script type="module">` já garante isso em HTML estático.
- Opções do combobox e abas adicionadas depois não são reconhecidas.
- Um aviso disparado com um diálogo modal aberto fica atrás do fundo do diálogo.

## Licença

MIT
