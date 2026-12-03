# 🌱 VitaGuard Estufas — Monitoramento Microclimático & Automação IoT

Sistema web interativo desenvolvido para o monitoramento em tempo real de estufas agrícolas protegidas (`Z-21` a `Z-26`), controle de atuadores climáticos, análise de risco e modelagem relacional de dados.

## 🚀 Funcionalidades Principais

- **Visão Geral das Estufas:** Mapa interativo das 6 zonas de cultivo (`Z-21` a `Z-26`) com telemetria de Temperatura, Umidade e CO₂.
- **Gráfico Térmico Dinâmico (24h):** Curva vetorial SVG atualizada em tempo real ao alternar entre zonas ou sortear novas leituras.
- **Controle de Atuadores:** Acionamento individual de *Ventilação Principal* (-3°C), *Irrigação por Gotejamento* (+10% umidade) e *Iluminação UV Auxiliar* (+1°C), com registro automático no histórico de eventos.
- **Matriz de Requisitos:** Gestão de requisitos funcionais (`RF01`–`RF28`) e não funcionais (`RNF01`–`RNF06`) com modal para cadastro de novos requisitos.
- **Arquitetura de Banco de Dados:** Dicionário de Dados Físico (7 entidades com chaves `PK` e `FK`) e Diagrama Entidade-Relacionamento (DER) nativo.
- **Exportação Nativa em PDF:** Geração client-side de relatórios técnicos em formato PDF 1.4.

## 🛠️ Tecnologias Utilizadas

- **Lógica & Interface:** JavaScript (ES6+), React (JSX), HTML5, Tailwind CSS
- **Gráficos & Relatórios:** SVG (Scalable Vector Graphics), PDF 1.4
- **Documentação & Dados:** Markdown, DBML, Tipagem Relacional SQL

## 📁 Estrutura do Projeto

- `app.jsx` — Código-fonte completo da aplicação React (7 abas integradas).
- `Documentacao_Academica_VitaGuard.md` — Resumo, Abstract, Introdução, Objetivo, Materiais e Métodos e Modelagem DBML/SQL.
- `README.md` — Apresentação do repositório.
