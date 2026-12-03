# Documentação Acadêmica e Técnica — VitaGuard Estufas

## Resumo

Com a expansão da transformação digital no agronegócio contemporâneo, a Agricultura de Precisão tornou-se essencial para garantir eficiência produtiva e sustentabilidade em ambientes de cultivo protegido. Estufas inteligentes são ecossistemas altamente sensíveis, nos quais variações de temperatura, umidade relativa e concentração de CO₂ impactam diretamente a saúde das plantas e a viabilidade econômica da safra. Nesse contexto, este trabalho tem como objetivo desenvolver o protótipo funcional e a arquitetura de dados do **VitaGuard Estufas**, uma plataforma voltada ao monitoramento microclimático, análise preditiva de risco e automação de protocolos preventivos. A metodologia baseou-se na engenharia de software aplicada a uma Single Page Application (SPA), contemplando painéis de telemetria por zonas (`Z-21` a `Z-26`), acionamento interativo de atuadores (ventilação, irrigação e iluminação UV), busca dinâmica com indicadores radiais e cálculo de Score de Risco, relatórios analíticos com exportação nativa em PDF, controle de acesso de usuários, matriz de requisitos e modelagem relacional normalizada (DER). Para a construção do sistema, foram empregados JavaScript, React (JSX), HTML, Tailwind CSS, gráficos vetoriais em SVG, sintaxe PDF 1.4, Markdown, DBML e tipagem SQL, deixando a arquitetura preparada para futura integração com hardware IoT e algoritmos de Aprendizagem de Máquina.

**Palavras-Chave:** Agricultura de Precisão, Estufas Inteligentes, Internet das Coisas, Monitoramento Preditivo, Engenharia de Software.

---

## Abstract

With the expansion of digital transformation in contemporary agribusiness, Precision Agriculture has become essential to ensure productive efficiency and sustainability in protected cultivation environments. Smart greenhouses are highly sensitive ecosystems in which variations in temperature, relative humidity, and CO₂ concentration directly impact plant health and crop economic viability. In this context, this work aims to develop the functional prototype and data architecture of **VitaGuard Estufas**, a platform focused on microclimatic monitoring, predictive risk analysis, and automation of preventive protocols. The methodology was based on software engineering applied to a Single Page Application (SPA), encompassing zonal telemetry dashboards (`Z-21` to `Z-26`), interactive actuator control (ventilation, irrigation, and UV lighting), dynamic search with radial indicators and Risk Score calculation, analytical reports with native PDF export, user access control, requirements matrix, and normalized relational modeling (ERD). To build the system, JavaScript, React (JSX), HTML, Tailwind CSS, SVG vector graphics, PDF 1.4 syntax, Markdown, DBML, and SQL typing were used, leaving the architecture prepared for future integration with IoT hardware and Machine Learning algorithms.

**Keywords:** Precision Agriculture, Smart Greenhouses, Internet of Things, Predictive Monitoring, Software Engineering.

---

## Introdução

O presente trabalho tem o objetivo principal de monitorar e analisar dados microclimáticos de ambientes protegidos com técnicas de Engenharia de Software, automação (IoT) e análise de risco utilizando linguagem JavaScript (integrada a modelagens em Python e SQL) e bibliotecas de visualização interativa. Mais concretamente, realizar o acompanhamento em tempo real de estufas agrícolas utilizando dados de temperatura, umidade relativa do ar e concentração de dióxido de carbono (CO₂), para posterior comparação entre diferentes zonas de cultivo (`Z-21` a `Z-26`), em busca da manutenção de condições ideais de desenvolvimento vegetal.

Uma estufa inteligente, ou ambiente de cultivo protegido, é uma estrutura equipada com sensores e atuadores que permitem controlar o microclima interno independentemente das variações climáticas externas. Realizar o monitoramento contínuo dessas variáveis ajuda a compreender melhor como cada cultura reage a oscilações térmicas e hídricas. Por isso a motivação em estruturar uma plataforma centralizada que permita acionar ventilação, irrigação e iluminação UV de forma preventiva, demonstrando como a tecnologia da informação tem um papel fundamental na agricultura de precisão e na redução de perdas operacionais.

Um dos principais problemas práticos é que esse estudo possui um viés multidisciplinar, exigindo conhecimentos de Agronomia, Automação (IoT), Modelagem de Dados e Engenharia de Software. Como a digitalização no campo ainda enfrenta barreiras de integração entre hardware, banco de dados e interfaces intuitivas para o produtor, a motivação deste projeto acadêmico é colaborar com o setor agrícola fornecendo uma arquitetura modular e disponibilizando nossa modelagem relacional e código-fonte para futura utilização e evolução (reúso), especialmente na integração com microcontroladores (como ESP32) e algoritmos preditivos.

A metodologia usada para o desenvolvimento consistiu em levantamento bibliográfico sobre agricultura de precisão e análise de Pareto, complementada pela prototipação funcional da interface em React, estilização com Tailwind CSS, gráficos vetoriais em SVG, geração nativa de relatórios em PDF e modelagem de banco de dados relacional por meio de Diagrama Entidade-Relacionamento (DER).

Os próximos passos serão mostrados no cronograma da seção 4.

---

## Objetivo

Esse trabalho tem como alvo um estudo bibliográfico e o desenvolvimento de um estudo de caso prático utilizando tecnologias de Engenharia de Software, modelagem de dados e automação (IoT) aplicado à Agricultura Inteligente, para ajudar no monitoramento em tempo real de estufas agrícolas e garantir que as variáveis microclimáticas — como temperatura, umidade e níveis de CO₂ — estejam dentro da faixa ideal de desenvolvimento das plantas. Como objetivo secundário, depois do monitoramento e comparação entre as diferentes zonas de cultivo, é possível realizar uma análise exploratória de outros dados operacionais, como o consumo de água e energia, o histórico de eventos e o acionamento de atuadores (ventilação, irrigação e iluminação UV), a fim de descobrir informações extras que sejam relevantes para o cálculo de risco, a prevenção de falhas e a emissão de relatórios analíticos.

---

## Materiais e Métodos

Como material, além das bases de dados de telemetria microclimática das zonas de cultivo (`Z-21` a `Z-26`), utilizaremos a linguagem de programação JavaScript (integrada a lógicas de Python e tipagem relacional SQL), o *framework* React, a biblioteca de estilização Tailwind CSS, além das linguagens de marcação, visualização e modelagem HTML (JSX), SVG (*Scalable Vector Graphics*), Markdown, DBML e a especificação PDF 1.4 para exportação nativa de relatórios analíticos.

Como metodologia para monitorar, diagnosticar e gerenciar as estufas agrícolas serão aplicadas duas abordagens principais: o Monitoramento Baseado em Regras de Limiar (*Threshold-Based Rules*) com Controle de Atuadores e a Análise de Priorização de Risco de Pareto associada à Modelagem Relacional de Dados. Os dados utilizados para a análise e tomada de decisão serão temperatura ambiente, umidade relativa do ar e concentração de dióxido de carbono (CO₂), complementados pelos registros de consumo hídrico e energético.

O Monitoramento Baseado em Regras de Limiar é uma técnica determinística e de baixa latência, pois avalia as leituras contínuas dos sensores em tempo real sem exigir alto custo computacional. Trata-se de um mecanismo orientado por parâmetros operacionais pré-definidos, no qual os valores numéricos coletados em cada setor são comparados a faixas mínimas e máximas ideais de cultivo. Dessa forma, o sistema classifica automaticamente o estado de cada zona (como operação normal ou alerta térmico) e permite o acionamento direto de atuadores — ventilação principal, irrigação por gotejamento e iluminação UV auxiliar — para corrigir desvios e restabelecer o equilíbrio microclimático.

A Análise de Priorização de Risco de Pareto, combinada à Modelagem Relacional de Dados, atua de forma estruturada para organizar o histórico operacional e identificar quais variáveis ou setores concentram a maior incidência de anomalias e consumo de recursos. Nessa abordagem, utiliza-se uma arquitetura de banco de dados normalizada por meio de Diagramas Entidade-Relacionamento (DER), na qual chaves primárias (PK) e estrangeiras (FK) conectam estufas, zonas, sensores, atuadores e registros de eventos. Essa estruturação hierárquica permite cruzar séries temporais de 24 horas, calcular índices de saúde por zona e consolidar diagnósticos para a tomada de decisão.
