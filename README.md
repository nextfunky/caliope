# Calíope à deriva

RPG cooperativo em pixel art para duas pessoas, cada uma no seu celular. Terror e ficção científica numa nave à deriva: combate em tempo real, puzzles em que cada jogador vê só metade das pistas, horta, pesca, cozinha, criação de armas, missões e masmorras.

Feito em HTML, CSS e JavaScript puros, sem etapa de build. O Supabase guarda o progresso das salas e conecta os dois jogadores.

## Colocar no ar

### 1. Supabase
1. Crie um projeto em [supabase.com](https://supabase.com).
2. Abra **SQL Editor**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
3. Em **Realtime > Settings**, confira se o acesso público aos canais está permitido.
4. Copie a **URL do projeto** e a chave **publishable** (ou `anon`) e preencha [`js/config.js`](js/config.js).

Nunca coloque no repositório a `service_role`, a *secret key* ou a senha do banco.

### 2. GitHub Pages
Em **Settings > Pages**, escolha **Deploy from a branch**, `main` e `/ (root)`. O endereço aparece na mesma tela.

### Rodar no computador
```
python -m http.server 8000
```
Abra `http://localhost:8000`.

## Como jogar em dupla
1. Um jogador toca em **Criar sala** e passa o código.
2. O outro digita o código (ou abre o convite) e toca em **Entrar**.
3. Quando os dois aparecem, qualquer um toca em **Começar**.

Quem tem o código da sala pode entrar nela. Não publique o seu.

### Controles
| | Celular | Computador |
| --- | --- | --- |
| Andar | bola à esquerda | WASD ou setas |
| Atacar | botão vermelho de cada lado | clique, mirando com o mouse |
| Rolar | Rolar | Espaço |
| Poder | botão do poder | Q ou botão direito |
| Usar | botão claro | E |
| Comer | Bolsa | 1 a 4 |
| Bolsa | Bolsa | B |

Ao mudar arquivos em `js/`, aumente o número `?v=` no fim do `index.html`, para ninguém jogar com uma versão antiga guardada no navegador.

## Como funciona

| Arquivo | O que faz |
| --- | --- |
| `js/config.js` | URL e chave pública do Supabase |
| `js/canal.js` | Liga os dois aparelhos: Supabase Realtime para se acharem, WebRTC para jogar |
| `js/rede.js` | Anfitrião, ordem das ações e gravação do progresso |
| `js/mundo.js` | Mapas e regras |
| `js/puzzles.js` | Os dez puzzles |
| `js/historia.js` | Textos, itens, receitas e missões |
| `js/arte.js` | Sprites e cenários desenhados em código |
| `js/jogo.js` | Telas, controles e combate |

Com a ligação direta aberta, movimentos e golpes vão de um celular ao outro sem passar pelo Supabase. Se a rede não permitir, o jogo continua pelo Realtime, com menos atualizações por segundo.
