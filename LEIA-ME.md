# LP Contato Comercial · Urban

Página estática (index.html + lp.css + lp.js), no design system Collection Viva Urban. Com o Jivo, a CSP precisa liberar `code.jivosite.com` e `*.jivosite.com` e o script inline dos callbacks do Jivo.

## Estrutura
1. **Hero com stories**: três cortes do filme HITS, com autoplay sem som, barras de progresso, toque para avançar ou segurar e botão "Ativar som". As cores do vídeo vazam para o fundo (luz ambiente) e há cartões flutuantes que seguem o mouse.
2. **Imersão**: rolagem conduzida por fachada de dia → noite (as luzes "acendem" do centro) → planta se montando em 3D → porta que se abre para o decorado. Tem três cenários: Arte, Caribe e Ares.
3. **Empreendimentos**: índice editorial com os 13, filtro por fase e, no desktop, a fachada que segue o cursor.
4. **Como funciona**: 3 passos.
5. **Atendimento**: o chat é o **JivoChat** (widget `NphtOIXYQb`, antes do `</body>`). Todos os CTAs com `data-jivo` abrem o Jivo, onde o corretor de plantão da vez atende e cadastra o número. A página não direciona para o WhatsApp. Quando o chat está offline (o Jivo informa pelo `jivo_api.chatMode()`, conferido a cada 15 s) ou o Jivo não carrega, a página entra no modo "agendar": os CTAs principais viram "Agendar contato", o selo do hero muda e o formulário pede o melhor horário. O lead chega com `origem: agendamento` e o campo `periodo`. Formulário pré-chat, LGPD, convite e horário ficam no painel do Jivo. O formulário da página continua logo abaixo.
6. **Rodapé**: avisos legais.

## Cortes do vídeo (pasta video/)
| Arquivo | Duração | Gatilho | Trecho do filme original |
|---|---|---|---|
| corte-1-investir.mp4 | 15 s | Valorização e demanda ("mina de ouro", "ativo de altíssima demanda") | 0–5,1 s · 22,3–32,3 s |
| corte-2-morar.mp4 | 11 s | Desejo ("acordar com vista para o mar", lazer, "tudo no mesmo endereço") | 32,3–43 s |
| corte-3-lancamento.mp4 | 13 s | Exclusividade de lançamento (terreno, plantas surgindo, prédio subindo) | 7,2–16,2 s · 22,3–26,6 s |

Teste A/B por campanha: `?corte=investir`, `?corte=morar` ou `?corte=lancamento` define o corte que abre primeiro.

## Antes de publicar (lp.js, objeto `LP`)
- `leadEndpoint`: URL que recebe o lead (CRM, RD Station via webhook, Apps Script).
- Horário do chat: é o do painel do Jivo. Fora dele, a página entra sozinha no modo "agendar".
- No HTML: trocar `DOMINIO` (canonical e og:image), remover o `noindex` e instalar GTM ou pixel.
- No rodapé: incluir CRECI, razão social e CNPJ.
- Confirmar os bairros dos demais empreendimentos (hoje só Arte e HITS citam o Altiplano, conforme os argumentos comerciais).

## Eventos (dataLayer)
`video_story`, `video_complete`, `video_unmute`, `imersao_cenario`, `imersao_completa`, `empreendimento_view`, `filtro_fase`, `jivo_open`, `jivo_lead` (gatilho do Lead no GTM), `jivo_message`, `chat_status` (online, offline ou nao_carregou), `agendar_click`, `form_start`, `generate_lead`, `cta_click`.
O lead leva `corte_video` (cortes vistos) e as UTMs.

## Medição: Google Tag Manager e GA4 (contas da Urban)
A página já tem o GTM, o modo de consentimento do Google e o aviso de cookies. Falta só o ID.

1. **GA4** (analytics.google.com, com o Google da Urban): crie a propriedade e um fluxo de dados **Web** com o endereço da LP. Copie o **ID de medição** (`G-...`).
2. **GTM** (tagmanager.google.com): crie um contêiner **Web**. Copie o **ID do contêiner** (`GTM-...`).
3. No GTM, vá em **Administrador → Importar contêiner**, escolha `gtm/gtm-lp-urban.json`, workspace "Existente", opção **Mesclar**. Isso cria a Google tag, uma tag de eventos e as variáveis.
4. Abra a variável **GA4 · ID de medição**, troque `G-XXXXXXXXXX` pelo ID do passo 1 e clique em **Enviar → Publicar**.
5. No `index.html`, preencha `GTM_ID = 'GTM-...'` (no `<head>`) e publique uma nova versão.
6. No GA4, em **Administrador → Eventos**, marque como **evento principal**: `generate_lead`, `jivo_lead` e `agendar_click`.
7. No GA4, em **Administrador → Definições personalizadas**, crie dimensões do tipo **Evento** para: `corte`, `cenario`, `empreendimento`, `local`, `fase`, `origem_lead`, `interesse`, `objetivo` e `status`. Sem isso, esses parâmetros não aparecem nos relatórios.
8. Teste com o **Visualizar** do GTM: aceite os cookies, assista a um corte, clique num empreendimento e confira os eventos chegando.

**Cookies e LGPD:** antes do "Aceitar", o Google só recebe sinais anônimos e sem cookies (modo de consentimento). A escolha fica salva no navegador, e o link "Cookies" do rodapé reabre o aviso. Com o aceite, o lead do formulário também leva `ga_client_id`, `fbp` e `fbc`, que permitem ligar o lead à visita e à campanha.
