# Turcopoles

> **Aviso de Fork Independente:** O **Turcopoles** é um fork independente e soberano do [**Yogurt**](https://github.com/FrigadeHQ/yogurt), criado originalmente pela [**Frigade**](https://frigade.com), ancorado na tag upstream [`v0.3.109`](https://github.com/FrigadeHQ/yogurt/releases/tag/v0.3.109) (commit `c04c56a8`, licença MIT) e mantido pela organização [**Preceptor OS**](https://github.com/preceptor-os).
>
> O Turcopoles utiliza a identidade visual do Preceptor OS (emblema Beaucéant e tema carmesim), **não possui afiliação nem endosso da Frigade**, e não baixa atualizações ou releases do repositório da FrigadeHQ. As releases e feeds oficiais deste fork são publicados em [`preceptor-os/turcopoles`](https://github.com/preceptor-os/turcopoles/releases). Veja [Créditos e Atribuição ao Projeto Original](#créditos-e-atribuição-ao-projeto-original) e [`SOBERANO.md`](SOBERANO.md) para detalhes.

<div align="center"><a href="README.md">English</a><span> · </span><a href="README.fr.md">Français</a><span> · </span><a href="README.de.md">Deutsch</a><span> · </span><a href="README.es.md">Español</a><span> · </span><strong>Português (Brasil)</strong><span> · </span><a href="README.it.md">Italiano</a><span> · </span><a href="README.ja.md">日本語</a><span> · </span><a href="README.zh-CN.md">简体中文</a><span> · </span><a href="README.ar.md">العربية</a><span> · </span><a href="README.tr.md">Türkçe</a><span> · </span><a href="README.vi.md">Tiếng Việt</a><span> · </span><a href="README.ru.md">Русский</a><span> · </span><a href="README.uk.md">Українська</a></div>
<br />

<p align="center"><a href="https://github.com/preceptor-os/turcopoles"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-banner-app-dark.webp"><img src="docs/assets/readme-banner-app-light.webp" width="880" alt="Turcopoles. Notas de reunião com IA, sem bot. O app mostra uma reunião de planejamento de lançamento com o painel Perguntar aberto."></picture></a></p>

<div align="center"><strong>Turcopoles</strong></div>
<div align="center">Notas de reunião privadas com IA, sem bot na chamada.<br />Uma alternativa gratuita e de código aberto ao Granola, ao Otter e ao Fireflies.</div>
<br />
<div align="center">
<a href="https://preceptor.eriktonon.com">Preceptor OS</a>
<span> · </span>
<a href="https://github.com/preceptor-os/turcopoles/releases">Releases</a>
<span> · </span>
<a href="https://github.com/FrigadeHQ/yogurt">Upstream (FrigadeHQ/yogurt)</a>
</div>

<div align="center"><sub><i>Tradução do <a href="README.md">README em inglês</a>. Em caso de divergência, a versão em inglês é a mais atual.</i></sub></div>

## Introdução

O Turcopoles grava o áudio do microfone e da chamada, depois transcreve e resume a conversa no seu Mac ou computador com Windows ou Linux. Ele identifica pelo nome quem fala no Zoom, no Teams e no Meet e responde a perguntas sobre várias reuniões, indicando as fontes.

## Por que criamos o Turcopoles

Nossas conversas só dizem respeito a nós. Fazer boas anotações não deveria exigir servidores de terceiros nem uma conta. Por isso, criamos o Turcopoles para gravar, transcrever e resumir as reuniões no seu computador. Ele só acessa a internet para baixar modelos e verificar se há atualizações.

## Conheça o Turcopoles

https://github.com/user-attachments/assets/0d5ea4bd-7c03-4f00-9da4-a591dcf5c482

## Download

Os binários e releases oficiais deste fork são publicados em [GitHub Releases](https://github.com/preceptor-os/turcopoles/releases):

- [Linux (`x86_64` AppImage)](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-linux-x86_64-setup.AppImage)
- [macOS (`arm64` DMG)](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-mac-arm64.dmg)
- [Windows (`x64` Instalador)](https://github.com/preceptor-os/turcopoles/releases/latest/download/Turcopoles-windows-x64-setup.exe)

Você também pode compilar diretamente a partir do código-fonte seguindo [docs/building.md](docs/building.md).

## O que o Turcopoles faz

- **Transcrição ao vivo.** O Turcopoles grava a chamada e transforma a fala em texto enquanto você conversa.
- **Resumos de reuniões.** O Turcopoles resume a conversa e as anotações que você acrescentar.
- **Privacidade por padrão.** O áudio, as transcrições e o processamento de IA ficam no seu computador.
- **Gratuito e de código aberto.** Você pode usar o Turcopoles sem criar uma conta.
- **Quem disse o quê.** O Turcopoles identifica pelo nome quem fala no Zoom, no Teams e no Meet, tanto no Mac quanto no Windows e no Linux.
- **Idiomas.** Para reuniões em um só idioma, escolha um dos 99 disponíveis ou use o modo Automático, que acompanha cada lado da chamada no idioma em que fala, mesmo quando alguém muda de idioma durante a reunião.
- **Lembretes de gravação.** O Turcopoles oferece a opção de gravar quando detecta o início de uma chamada compatível.
- **Respostas com fontes.** O Turcopoles responde a perguntas sobre várias reuniões e inclui links para as fontes.
- **Pastas e busca.** Você pode encontrar reuniões por pasta, título, notas ou transcrição.
- **Cópia e exportação.** Você pode copiar as notas ou a transcrição, ou salvar ambas em Markdown.
- **Servidor MCP local.** Ao ativar esse recurso, você permite que os apps no computador leiam suas notas, transcrições, áudios salvos e dados de cada reunião no calendário (nomes e e-mails dos participantes).
- **Fim automático da gravação.** Por padrão, o Turcopoles para de gravar quando detecta que a chamada terminou. Se você iniciar a gravação por **Nova nota**, o Turcopoles pede confirmação antes de parar, pois pode não ser uma chamada.

## Veja a demonstração

https://github.com/user-attachments/assets/da16b894-beb1-491a-89e1-fd10666dc9b8

## Como funciona

1. **Grave.** Inicie a gravação do microfone e do áudio da chamada e acrescente suas próprias notas se quiser.
2. **Transcreva.** O Turcopoles usa o whisper.cpp e, nos Macs compatíveis, o Apple SpeechAnalyzer.
3. **Resuma e faça perguntas.** O llama.cpp executa localmente um modelo de pesos abertos.

Os dados das reuniões ficam no seu computador, e o Turcopoles acessa a internet para baixar modelos e verificar se há atualizações.

<details><summary>Onde ficam suas reuniões, gravações, configurações e modelos</summary>

- No Mac, ficam em `~/Library/Application Support/Turcopoles`.
- No Windows, ficam em `%APPDATA%\Turcopoles`.
- No Linux, ficam em `~/.config/Turcopoles` ou em `$XDG_CONFIG_HOME/Turcopoles` se a variável estiver definida.

</details>

## Perguntas frequentes

<details><summary><strong>De que tipo de computador preciso?</strong></summary>

<br>

> Um Mac com chip da Apple e macOS 14.4 ou posterior, um PC de 64 bits com Windows 10 (versão 2004) ou posterior, ou um computador Linux de 64 bits com Ubuntu 22.04 ou posterior. Em todos os casos, são necessários pelo menos 8 GB de memória. Se o computador for lento demais para transcrever ao vivo, o Turcopoles faz a transcrição logo após o fim de cada reunião. No Windows e no Linux, você conecta seu calendário usando um link privado.

</details>

<details><summary><strong>O Turcopoles entra nas minhas reuniões?</strong></summary>

<br>

> Não. O Turcopoles grava o áudio do microfone e o som reproduzido pelo computador. Como nenhum bot entra na chamada, avise os outros participantes de que você está gravando.

</details>

<details><summary><strong>As gravações ficam salvas?</strong></summary>

<br>

> O áudio é salvo por padrão, e você pode desativar essa opção nas Configurações para as próximas reuniões.

</details>

<details><summary><strong>O Turcopoles é gratuito?</strong></summary>

<br>

> Sim. O Turcopoles é gratuito e tem código aberto sob a licença MIT. Você não precisa de uma conta.

</details>

<details><summary><strong>O Turcopoles funciona offline?</strong></summary>

<br>

> Sim. Basta baixar os modelos de IA uma vez para que o Turcopoles faça as transcrições e os resumos no seu computador.

</details>

<details><summary><strong>O Turcopoles usa minhas reuniões para treinar IA? Alguém da equipe do Turcopoles pode ler o conteúdo delas?</strong></summary>

<br>

> Não. Suas gravações, transcrições e notas ficam no seu computador, e ninguém da equipe do Turcopoles pode ler esse conteúdo porque o Turcopoles não tem um servidor que o receba. Os modelos de IA rodam no seu computador e não aprendem com as suas reuniões. O Turcopoles só acessa a internet para baixar os modelos, verificar se há atualizações e consultar seu calendário, caso você adicione um link.

</details>

<details><summary><strong>É seguro usar o Turcopoles em reuniões confidenciais?</strong></summary>

<br>

> O Turcopoles mantém tudo no seu computador, sem enviar o áudio, as transcrições ou as notas para servidores, e faz as transcrições e os resumos offline. Isso permite usá-lo em chamadas com clientes, sessões de terapia, trabalhos jurídicos e reuniões de conselho em que o áudio não pode ser enviado a um serviço na nuvem. Você também pode desativar o salvamento do áudio nas **Configurações** e, como o Turcopoles tem código aberto, qualquer pessoa pode verificar o que ele faz. Siga as regras de consentimento para gravação que se aplicam a você.

</details>

<details><summary><strong>De quanta memória preciso?</strong></summary>

<br>

> Pelo menos 8 GB. Durante a configuração, o Turcopoles verifica seu computador e escolhe os melhores modelos de transcrição e de geração de notas que ele consegue rodar bem. Com 16 GB ou mais, o Turcopoles geralmente consegue rodar um modelo maior que produz notas de melhor qualidade.

</details>

<details><summary><strong>Posso transformar uma gravação que já tenho em notas?</strong></summary>

<br>

> Sim. Use **Carregar um arquivo** para adicionar uma gravação em MP3, M4A ou WAV. O Turcopoles transcreve o áudio no seu computador e gera as notas, como faria em uma reunião ao vivo.

</details>

<details><summary><strong>Posso fazer perguntas sobre todas as minhas reuniões de uma vez?</strong></summary>

<br>

> Sim. Use **Perguntar** para fazer perguntas sobre uma reunião, uma pasta ou todas as reuniões de uma vez, como “O que decidimos sobre os preços?”. As respostas indicam quais reuniões serviram de fonte, e tudo roda no seu computador.

</details>

<details><summary><strong>Como a precisão se compara à da transcrição na nuvem?</strong></summary>

<br>

> O Turcopoles usa o Parakeet da NVIDIA para o inglês e outros 24 idiomas europeus e o Whisper para os demais, com precisão próxima à da transcrição na nuvem. Computadores lentos demais para rodar o Parakeet usam um modelo menor do Whisper, que comete mais erros, principalmente em outros idiomas além do inglês. Você pode adicionar nomes e palavras a um vocabulário personalizado para que apareçam com a grafia correta.

</details>

<details><summary><strong>Qual é o tamanho do download na configuração inicial?</strong></summary>

<br>

> Depende do seu computador. O Turcopoles configura primeiro a transcrição e depois baixa os modelos de geração de notas selecionados para o seu computador. Você já pode gravar assim que a configuração termina, e pode gerar notas e fazer perguntas offline assim que o modelo de notas estiver pronto.

</details>

<details><summary><strong>Como conecto meu app de assistente de IA?</strong></summary>

<br>

> Em **Configurações → Apps de IA**, ative o acesso, copie o comando auxiliar e adicione-o como servidor MCP local no app do seu assistente. O acesso vem desativado por padrão. O app pode ler suas reuniões (incluindo o evento do calendário e os nomes e e-mails dos participantes), notas e transcrições, mas não pode alterá-las. Ele pode enviar o conteúdo que lê ao próprio modelo online. Para impedir novas leituras, desative o acesso no Turcopoles.

</details>

<details><summary><strong>Outros apps podem ler minhas notas via MCP?</strong></summary>

<br>

> O acesso fica desativado até você habilitá-lo em **Configurações → Apps de IA**. Os apps recebem acesso somente de leitura às reuniões (incluindo o evento do calendário e os nomes e e-mails dos participantes), às notas e às transcrições. No Mac e no Linux, o Turcopoles usa um socket na pasta do seu perfil com permissões `0600`, de modo que apenas sua conta de usuário pode abri-lo. No Windows, o Turcopoles usa um pipe nomeado que recebe um novo nome aleatório a cada inicialização, e esse nome fica armazenado apenas na pasta do seu perfil. Como não há um token por app, qualquer app executado na sua conta pode ler os dados enquanto o acesso estiver ativado. Nas Configurações, os apps conectados aparecem com os nomes que eles mesmos informam.

</details>

<details><summary><strong>Quais modelos de IA o Turcopoles usa?</strong></summary>

<br>

> A transcrição usa o Parakeet TDT 0.6B v3 (NVIDIA, CC BY 4.0) para os 25 idiomas que ele cobre e o Whisper para os demais, ambos via whisper.cpp, com a versão large-v3-turbo do Whisper ou um modelo menor, dependendo do computador. Nos Macs compatíveis, o Apple SpeechAnalyzer fornece a transcrição ao vivo, enquanto o Parakeet ou o Whisper gera a versão que fica salva. Depois da reunião, o Turcopoles distingue pela voz os participantes do outro lado da chamada com o TitaNet Large (NVIDIA, CC BY 4.0), usando o sherpa-onnx e o ONNX Runtime. Para gerar resumos e respostas, o Turcopoles usa um modelo local de pesos abertos das famílias Gemma 4, gpt-oss ou Qwen3, escolhido de acordo com o seu hardware e executado pelo llama.cpp. O app usa Electron e dispensa uma conta.

</details>

<details><summary><strong>Quais idiomas o Turcopoles aceita?</strong></summary>

<br>

> Por padrão, a opção **Idioma falado** usa apenas o inglês. Para usar outros idiomas, selecione **Outro idioma** em **Configurações → Gravação e notas → Idioma** ou no menu **Inglês** abaixo da nota, antes ou durante a gravação. A opção começa no modo **Automático**, que identifica o idioma pela fala, mas, se todas as suas reuniões forem no mesmo idioma, você pode escolhê-lo na lista de 99 idiomas. Quando você escolhe um idioma, o Turcopoles usa essa escolha em toda a transcrição, sem risco de transcrever um trecho em outro idioma por engano.
>
> No modo Automático, cada lado da chamada pode falar seu próprio idioma, e o Turcopoles acompanha a conversa mesmo quando alguém muda de idioma no meio da reunião. Os resumos seguem o idioma principal da reunião ou o que você escolher em **Configurações → Idioma do resumo**. No painel Perguntar, as respostas seguem o idioma da sua pergunta. Nas Configurações, você também pode escolher entre 32 idiomas para a interface do app.

</details>

<details><summary><strong>Com quais apps de chamada o Turcopoles funciona?</strong></summary>

<br>

> Você pode gravar chamadas em qualquer app porque o Turcopoles captura o áudio do microfone e do sistema. O Turcopoles detecta chamadas no Zoom, no Teams e no Meet. No Mac, se você conceder a permissão de Acessibilidade, o Turcopoles também consegue ler os nomes dos participantes quando o app da chamada mostra quem está falando.

</details>

<details><summary><strong>Como o Turcopoles sabe que uma chamada começou?</strong></summary>

<br>

> Ele verifica quais apps estão usando o microfone. Para chamadas no navegador, também verifica o título da aba ou se há um evento no calendário com horário próximo e link de chamada. Quando detecta a chamada, o Turcopoles oferece a opção de gravar, e a gravação só começa se você aceitar.

</details>

<details><summary><strong>Como conecto meu calendário?</strong></summary>

<br>

> No Mac, permita o acesso ao Calendário nas Configurações. O Turcopoles lê os calendários que já estão no computador e deixa você escolher quais exibir. Você não precisa entrar na sua conta de calendário pelo Turcopoles.

</details>

## Suporte

- [Ajuda e Documentação](docs/README.md)
- [GitHub Issues](https://github.com/preceptor-os/turcopoles/issues)
- [Relatar um bug](https://github.com/preceptor-os/turcopoles/issues/new)

## Desenvolvimento

- [Compilar e executar localmente](docs/building.md)
- [Política do fork soberano (`SOBERANO.md`)](SOBERANO.md)
- [Como contribuir](CONTRIBUTING.md)

## Créditos e Atribuição ao Projeto Original

- **Projeto original:** [**Yogurt (`FrigadeHQ/yogurt`)**](https://github.com/FrigadeHQ/yogurt), criado e desenvolvido originalmente pela [**Frigade**](https://frigade.com).
- **Base upstream:** Ancorado na release [`v0.3.109`](https://github.com/FrigadeHQ/yogurt/releases/tag/v0.3.109) (commit `c04c56a8a9abbaf59c936634066f0123c5e3046e`).
- **Licença e copyright:** Distribuído sob a [licença MIT](LICENSE) (`Copyright (c) 2026 Frigade`). Todos os avisos de direitos autorais, textos de licença e atribuições de terceiros originais permanecem preservados em [LICENSE](LICENSE) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Manutenção independente:** O **Turcopoles** é mantido de forma independente pela organização [**Preceptor OS**](https://github.com/preceptor-os), sem afiliação ou endosso da Frigade.

---

**Turcopoles** é um fork independente mantido pela organização [Preceptor OS](https://github.com/preceptor-os), baseado no [Yogurt](https://github.com/FrigadeHQ/yogurt) da [Frigade](https://frigade.com) sob a [licença MIT](LICENSE).