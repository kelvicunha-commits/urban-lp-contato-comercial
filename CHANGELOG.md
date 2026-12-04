# Histórico de versões

Versionamento semântico: MAIOR.MENOR.CORREÇÃO.
- **MAIOR**: mudança de estrutura da página.
- **MENOR**: seção ou recurso novo.
- **CORREÇÃO**: ajustes de texto, imagem ou estilo.

Cada versão tem uma tag no git (`v1.0.0`). Ao publicar uma versão, atualize também o `?v=` do CSS e do JS no `index.html` para limpar o cache dos navegadores.

## [1.2.0] · 04/12/2026 · em teste (noindex)
- Google Tag Manager no `<head>`, com o modo de consentimento do Google. Carrega quando o `GTM_ID` for preenchido.
- Aviso de cookies (LGPD) com Aceitar e Recusar, a escolha salva no navegador e o link "Cookies" no rodapé.
- O lead leva `ga_client_id`, `fbp` e `fbc` quando houver aceite.
- Contêiner pronto para importar (`gtm/gtm-lp-urban.json`): Google tag do GA4 e uma tag com os 16 eventos da LP e seus parâmetros.
- Novo evento: `consent_update`.

## [1.1.0] · 04/12/2026 · em teste (noindex)
- Modo "agendar" quando o chat está offline: o status vem do Jivo (`jivo_api.chatMode()`) e é conferido a cada 15 s. Fora do horário, ou se o Jivo não carregar, os CTAs principais viram "Agendar contato" e levam ao formulário.
- Campo opcional "Melhor horário para contato" no formulário. O lead leva `periodo` e `origem: agendamento`.
- Novos eventos: `chat_status` e `agendar_click`.
- Saiu o horário fixo do `lp.js`. Agora vale o horário do painel do Jivo.

## [1.0.0] · 03/12/2026 · em teste (noindex)
Primeira versão completa, ainda fora dos buscadores (`noindex`).
- Hero com três cortes do filme HITS em formato stories (Investir, Morar, Lançamento) e teste A/B por `?corte=`.
- Imersão por rolagem: fachada de dia e de noite, planta em 3D e decorado (Arte, Caribe, Ares).
- Índice dos 13 empreendimentos com filtro por fase e fachada fixa ao lado no desktop.
- Atendimento pelo JivoChat com o corretor de plantão, sem redirecionar para o WhatsApp.
- Formulário de captação com aceite de LGPD.
- Rodapé com política de privacidade (vivaurban.com.br/lgpd) e avisos legais.

### Pendências antes de liberar
- Configurar `leadEndpoint` no `lp.js`.
- Trocar `DOMINIO` no `index.html` e remover o `noindex`.
- Criar GA4 e GTM no Google da Urban e preencher o `GTM_ID` (passo a passo no LEIA-ME).
- Incluir CRECI, razão social e CNPJ no rodapé e validar com o jurídico a ausência dos registros de incorporação.
