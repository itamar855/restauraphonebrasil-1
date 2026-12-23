/**
 * RESTAURA PHONE BRASIL — CORE ENGINE (2026)
 * Sistema de Experiência do Usuário estilo Apple + iPlanet
 * Quizzes Interativos, Rastreamento Pro Meta/Google, Admin Editável e WhatsApp Routing
 */

(function () {
  'use strict';

  // =========================================================
  // 1. CONFIGURAÇÃO GERAL & REGRAS DE NEGÓCIO (EDITÁVEIS)
  // =========================================================
  // =========================================================
  // FUNIS DE QUALIFICAÇÃO EM ESTILO FLUXOGRAMA (EDITÁVEIS)
  // =========================================================
  const DEFAULT_BUY_FUNNEL = [
    {
      id: "platform",
      title: "iPhone ou Android?",
      subtitle: "Escolha o tipo de celular que você procura.",
      shortLabel: "iPhone ou Android",
      options: [
        { id: "apple", icon: "apple", label: "iPhone", sub: "Novos e seminovos, do XR ao 18 Pro Max", nextStep: "apple_models" },
        { id: "android", icon: "android", label: "Android", sub: "Samsung, Xiaomi, Motorola e outros", nextStep: "android_brand" }
      ]
    },
    {
      id: "android_brand",
      title: "Qual marca?",
      subtitle: "Escolha a marca do Android que você procura.",
      shortLabel: "Marca Android",
      options: [
        { id: "samsung", icon: "sparkles", label: "Samsung Galaxy", sub: "Linha S, Linha A e dobráveis", nextStep: "samsung_models" },
        { id: "xiaomi", icon: "box", label: "Xiaomi, Redmi ou POCO", sub: "Toda a linha lacrada", nextStep: "xiaomi_models" },
        { id: "motorola_outro", icon: "smartphone", label: "Motorola, Realme ou outra", sub: "Digite o modelo que procura", nextStep: "condition_storage", input: true, inputPlaceholder: "Ex.: Moto G85, Realme C75" }
      ]
    },
    {
      id: "apple_models",
      title: "Qual modelo de iPhone você procura?",
      subtitle: "Toque na geração e escolha a versão exata (normal, Plus, Pro ou Pro Max).",
      shortLabel: "Modelo do iPhone",
      options: [
        { id: "ip-18", icon: "sparkles", label: "iPhone 18", sub: "18 Pro ou 18 Pro Max • Lançamento", nextStep: "condition_storage", variants: ["iPhone 18 Pro", "iPhone 18 Pro Max"] },
        { id: "ip-17", icon: "sparkles", label: "iPhone 17", sub: "17e, 17, Air, 17 Pro ou 17 Pro Max", nextStep: "condition_storage", variants: ["iPhone 17e", "iPhone 17", "iPhone Air", "iPhone 17 Pro", "iPhone 17 Pro Max"] },
        { id: "ip-16", icon: "smartphone", label: "iPhone 16", sub: "16e, 16, 16 Plus, 16 Pro ou 16 Pro Max", nextStep: "condition_storage", variants: ["iPhone 16e", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max"] },
        { id: "ip-15", icon: "smartphone", label: "iPhone 15", sub: "15, 15 Plus, 15 Pro ou 15 Pro Max", nextStep: "condition_storage", variants: ["iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max"] },
        { id: "ip-14", icon: "smartphone", label: "iPhone 14", sub: "14, 14 Plus, 14 Pro ou 14 Pro Max", nextStep: "condition_storage", variants: ["iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max"] },
        { id: "ip-13", icon: "smartphone", label: "iPhone 13", sub: "13 mini, 13, 13 Pro ou 13 Pro Max", nextStep: "condition_storage", variants: ["iPhone 13 mini", "iPhone 13", "iPhone 13 Pro", "iPhone 13 Pro Max"] },
        { id: "ip-12", icon: "smartphone", label: "iPhone 12", sub: "12 mini, 12, 12 Pro ou 12 Pro Max", nextStep: "condition_storage", variants: ["iPhone 12 mini", "iPhone 12", "iPhone 12 Pro", "iPhone 12 Pro Max"] },
        { id: "ip-11", icon: "smartphone", label: "iPhone 11", sub: "11, 11 Pro ou 11 Pro Max", nextStep: "condition_storage", variants: ["iPhone 11", "iPhone 11 Pro", "iPhone 11 Pro Max"] },
        { id: "ip-xr-xs", icon: "smartphone", label: "iPhone XR ou XS", sub: "XR, XS ou XS Max • Opção econômica", nextStep: "condition_storage", variants: ["iPhone XR", "iPhone XS", "iPhone XS Max"] },
        { id: "ip-nao-sei", icon: "message", label: "Ainda não decidi o modelo", sub: "Quero ajuda para escolher", nextStep: "condition_storage" }
      ]
    },
    {
      id: "xiaomi_models",
      title: "Qual modelo da Linha Xiaomi você procura?",
      subtitle: "Toda a linha Xiaomi lacrada de fábrica:",
      shortLabel: "Modelo Xiaomi",
      options: [
        { id: "xiao-note-17", icon: "sparkles", label: "Redmi Note 17", sub: "Note 17, 17 5G, 17 Pro 5G ou 17 Pro Max 5G", nextStep: "condition_storage" },
        { id: "xiao-note-15", icon: "smartphone", label: "Redmi Note 15", sub: "Note 15, 15 5G, 15 Pro 5G ou 15 Pro+ 5G", nextStep: "condition_storage" },
        { id: "xiao-redmi", icon: "smartphone", label: "Redmi 17, 15, 15C ou A7 Pro", sub: "Linha de entrada, menor preço", nextStep: "condition_storage" },
        { id: "xiao-poco", icon: "box", label: "POCO X8 ou F7", sub: "X8 Pro, X8 Pro Max ou F7", nextStep: "condition_storage" },
        { id: "xiao-poco-c", icon: "box", label: "POCO C85, C81 Pro ou C71", sub: "POCO de entrada", nextStep: "condition_storage" },
        { id: "xiao-outro", icon: "tools", label: "Outro modelo Xiaomi", sub: "Consultar disponibilidade no WhatsApp", nextStep: "condition_storage" }
      ]
    },
    {
      id: "samsung_models",
      title: "Qual modelo Samsung Galaxy você procura?",
      subtitle: "Linha S top de linha e Linha A com super autonomia de bateria:",
      shortLabel: "Modelo Samsung",
      options: [
        { id: "sam-s24", icon: "sparkles", label: "Galaxy S24 / S24+ / S24 Ultra", sub: "Lançamento com Galaxy AI, titânio e câmera de 200MP", nextStep: "condition_storage" },
        { id: "sam-s23", icon: "sparkles", label: "Galaxy S23 / S23+ / S23 Ultra", sub: "Processador Snapdragon veloz e zoom potente", nextStep: "condition_storage" },
        { id: "sam-a55-a35", icon: "smartphone", label: "Galaxy A55 / A35 5G", sub: "Design em metal/vidro, tela 120Hz e proteção contra água", nextStep: "condition_storage" },
        { id: "sam-a15-a25", icon: "smartphone", label: "Galaxy A15 / A25 5G", sub: "Bateria para 2 dias e preço super acessível", nextStep: "condition_storage" },
        { id: "sam-z-fold-flip", icon: "box", label: "Galaxy Z Fold / Z Flip", sub: "Aparelhos dobráveis inovadores com estilo único", nextStep: "condition_storage" },
        { id: "sam-outro", icon: "tools", label: "Outro modelo Samsung", sub: "Consultar opções a pronta-entrega", nextStep: "condition_storage" }
      ]
    },
    {
      id: "condition_storage",
      title: "Novo ou seminovo?",
      subtitle: "Todo seminovo é revisado em 32 pontos e tem garantia da loja.",
      shortLabel: "Novo ou Seminovo",
      options: [
        { id: "novo-lacrado", icon: "box", label: "Novo lacrado", sub: "Garantia de 1 ano do fabricante", nextStep: "tradein" },
        { id: "seminovo", icon: "shieldCheck", label: "Seminovo revisado", sub: "Mais em conta, com garantia da loja", nextStep: "tradein" },
        { id: "novo-ou-seminovo", icon: "sparkles", label: "Quero ver os dois", sub: "A loja te mostra as opções e os preços", nextStep: "tradein" }
      ]
    },
    {
      id: "tradein",
      title: "Vai dar um celular usado na troca?",
      subtitle: "Seu usado entra como parte do pagamento.",
      shortLabel: "Usado na Troca",
      options: [
        { id: "sim-troca", icon: "tradein", label: "Sim, tenho um usado", sub: "Digite o modelo do seu celular atual", nextStep: "payment_method", input: true, inputPlaceholder: "Ex.: iPhone 11, Galaxy A32" },
        { id: "nao-troca", icon: "creditCard", label: "Não, só quero comprar", sub: "", nextStep: "payment_method" }
      ]
    },
    {
      id: "payment_method",
      title: "Como prefere pagar?",
      subtitle: "Pix com desconto ou até 18x no cartão.",
      shortLabel: "Forma de Pagamento",
      options: [
        { id: "pagto-pix", icon: "sparkles", label: "Pix à vista", sub: "Melhor preço", nextStep: "unit" },
        { id: "pagto-cartao", icon: "creditCard", label: "Cartão em até 18x", sub: "", nextStep: "unit" },
        { id: "pagto-misto", icon: "tradein", label: "Entrada + cartão", sub: "Parte no Pix e o resto no cartão", nextStep: "unit" }
      ]
    },
    {
      id: "unit",
      title: "Qual loja em Petrolina é melhor para você?",
      subtitle: "A Loja Principal é a Unidade Vila Eulália. Selecione sua preferência:",
      shortLabel: "Loja de Preferência",
      options: [
        { id: "vilaEulalia", icon: "mapPin", label: "Unidade Vila Eulália (Loja Principal)", sub: "R. Srg. José N. de Amorim (José e Maria) • Nota 4.9", nextStep: "customer_name" },
        { id: "santaLuzia", icon: "mapPin", label: "Unidade Santa Luzia", sub: "Av. Pref. José Francisco de Albuquerque Cavalcante • Nota 5.0", nextStep: "customer_name" }
      ]
    },
    // O nome fica por último: como primeira pergunta, era onde mais gente desistia do quiz
    {
      id: "customer_name",
      type: "text_input",
      title: "Para terminar, qual é o seu nome?",
      subtitle: "Assim a loja já te chama pelo nome no WhatsApp.",
      shortLabel: "Nome do Cliente",
      nextStep: "finish"
    }
  ];

  const DEFAULT_REPAIR_FUNNEL = [
    {
      id: "device_brand",
      title: "Qual é a marca do aparelho que precisa de conserto?",
      subtitle: "Nossos técnicos são certificados e especialistas em todas as marcas.",
      shortLabel: "Marca do Aparelho",
      options: [
        { id: "apple", icon: "apple", label: "Apple iPhone", sub: "Do iPhone 7 ao 18 Pro Max • Telas, baterias e placa", nextStep: "repair_apple_models" },
        { id: "samsung", icon: "smartphone", label: "Samsung Galaxy", sub: "Linha S, Linha A, Z Fold e Z Flip", nextStep: "repair_samsung_models" },
        { id: "xiaomi", icon: "box", label: "Xiaomi / Redmi / POCO", sub: "Especialistas em Xiaomi • Peças de primeira linha", nextStep: "repair_xiaomi_models" },
        { id: "motorola", icon: "smartphone", label: "Motorola", sub: "Moto G, Moto E, Edge e Razr", nextStep: "repair_motorola_models" },
        { id: "realme", icon: "smartphone", label: "Realme", sub: "Linhas Note, C e Número", nextStep: "repair_realme_models" },
        { id: "outro", icon: "tools", label: "Outra marca, iPad ou tablet", sub: "Digite o modelo na próxima etapa", nextStep: "repair_other_model" }
      ]
    },
    // Etapas de modelo: cada opção é uma geração/linha; "variants" lista os modelos exatos,
    // que aparecem ao tocar na opção. "input: true" abre um campo para digitar o modelo.
    {
      id: "repair_apple_models",
      title: "Qual é o modelo do seu iPhone?",
      subtitle: "Toque na geração e escolha o modelo exato.",
      hint: "Não sabe o modelo? Toque em \"Não sei o modelo\" no fim da lista, ou veja em Ajustes › Geral › Sobre.",
      shortLabel: "Modelo do iPhone",
      options: [
        { id: "rep-ip-18", icon: "sparkles", label: "iPhone 18", sub: "18 Pro ou 18 Pro Max", nextStep: "issue_type", variants: ["iPhone 18 Pro", "iPhone 18 Pro Max"] },
        { id: "rep-ip-17", icon: "sparkles", label: "iPhone 17", sub: "17e, 17, Air, 17 Pro ou 17 Pro Max", nextStep: "issue_type", variants: ["iPhone 17e", "iPhone 17", "iPhone Air", "iPhone 17 Pro", "iPhone 17 Pro Max"] },
        { id: "rep-ip-16", icon: "smartphone", label: "iPhone 16", sub: "16, 16 Plus, 16 Pro, 16 Pro Max ou 16e", nextStep: "issue_type", variants: ["iPhone 16e", "iPhone 16", "iPhone 16 Plus", "iPhone 16 Pro", "iPhone 16 Pro Max"] },
        { id: "rep-ip-15", icon: "smartphone", label: "iPhone 15", sub: "15, 15 Plus, 15 Pro ou 15 Pro Max", nextStep: "issue_type", variants: ["iPhone 15", "iPhone 15 Plus", "iPhone 15 Pro", "iPhone 15 Pro Max"] },
        { id: "rep-ip-14", icon: "smartphone", label: "iPhone 14", sub: "14, 14 Plus, 14 Pro ou 14 Pro Max", nextStep: "issue_type", variants: ["iPhone 14", "iPhone 14 Plus", "iPhone 14 Pro", "iPhone 14 Pro Max"] },
        { id: "rep-ip-13", icon: "smartphone", label: "iPhone 13", sub: "13 mini, 13, 13 Pro ou 13 Pro Max", nextStep: "issue_type", variants: ["iPhone 13 mini", "iPhone 13", "iPhone 13 Pro", "iPhone 13 Pro Max"] },
        { id: "rep-ip-12", icon: "smartphone", label: "iPhone 12", sub: "12 mini, 12, 12 Pro ou 12 Pro Max", nextStep: "issue_type", variants: ["iPhone 12 mini", "iPhone 12", "iPhone 12 Pro", "iPhone 12 Pro Max"] },
        { id: "rep-ip-11", icon: "smartphone", label: "iPhone 11", sub: "11, 11 Pro ou 11 Pro Max", nextStep: "issue_type", variants: ["iPhone 11", "iPhone 11 Pro", "iPhone 11 Pro Max"] },
        { id: "rep-ip-x", icon: "smartphone", label: "iPhone X, XR ou XS", sub: "X, XR, XS ou XS Max", nextStep: "issue_type", variants: ["iPhone X", "iPhone XR", "iPhone XS", "iPhone XS Max"] },
        { id: "rep-ip-antigo", icon: "smartphone", label: "iPhone SE, 8 ou 7", sub: "SE (2ª ou 3ª geração), 8, 8 Plus, 7 ou 7 Plus", nextStep: "issue_type", variants: ["iPhone SE (2ª geração)", "iPhone SE (3ª geração)", "iPhone 8", "iPhone 8 Plus", "iPhone 7", "iPhone 7 Plus"] },
        { id: "rep-ip-nao-sei", icon: "message", label: "Não sei o modelo", sub: "Toque no que parece com o seu iPhone", nextStep: "issue_type", variants: [
          { label: "Tem botão redondo abaixo da tela", value: "iPhone com botão de início (SE, 8 ou 7) — modelo a confirmar" },
          { label: "Tem um recorte (entalhe) no topo da tela", value: "iPhone com entalhe (X ao 14, ou 16e) — modelo a confirmar" },
          { label: "Tem uma \"ilha\" preta no topo da tela", value: "iPhone com Dynamic Island (14 Pro ao 18) — modelo a confirmar" },
          { label: "Não sei mesmo: o técnico identifica na loja", value: "iPhone — modelo a identificar na loja" }
        ] },
        { id: "rep-ip-outro", icon: "tools", label: "Outro modelo ou iPad", sub: "Digite o modelo", nextStep: "issue_type", input: true, inputPlaceholder: "Ex.: iPad 9ª geração, iPhone 6s" }
      ]
    },
    {
      id: "repair_samsung_models",
      title: "Qual é o modelo do seu Samsung Galaxy?",
      subtitle: "Toque na linha e escolha o modelo exato.",
      hint: "Não sabe o modelo? Toque em \"Não sei o modelo\" no fim da lista, ou veja em Configurações › Sobre o telefone.",
      shortLabel: "Modelo Samsung",
      options: [
        { id: "rep-sam-s25", icon: "sparkles", label: "Galaxy S25", sub: "S25, S25+, S25 Ultra ou S25 Edge", nextStep: "issue_type", variants: ["Galaxy S25", "Galaxy S25+", "Galaxy S25 Ultra", "Galaxy S25 Edge"] },
        { id: "rep-sam-s24", icon: "sparkles", label: "Galaxy S24", sub: "S24, S24+, S24 Ultra ou S24 FE", nextStep: "issue_type", variants: ["Galaxy S24", "Galaxy S24+", "Galaxy S24 Ultra", "Galaxy S24 FE"] },
        { id: "rep-sam-s23", icon: "smartphone", label: "Galaxy S23", sub: "S23, S23+, S23 Ultra ou S23 FE", nextStep: "issue_type", variants: ["Galaxy S23", "Galaxy S23+", "Galaxy S23 Ultra", "Galaxy S23 FE"] },
        { id: "rep-sam-s20-s22", icon: "smartphone", label: "Galaxy S20, S21 ou S22", sub: "Normal, +, Ultra ou FE", nextStep: "issue_type", variants: ["Galaxy S22", "Galaxy S22+", "Galaxy S22 Ultra", "Galaxy S21", "Galaxy S21+", "Galaxy S21 Ultra", "Galaxy S21 FE", "Galaxy S20", "Galaxy S20+", "Galaxy S20 Ultra", "Galaxy S20 FE"] },
        { id: "rep-sam-a-recente", icon: "smartphone", label: "Galaxy A recente", sub: "A06, A16, A26, A36, A56 e anteriores de 2024", nextStep: "issue_type", variants: ["Galaxy A06", "Galaxy A16", "Galaxy A26", "Galaxy A36", "Galaxy A56", "Galaxy A05s", "Galaxy A15", "Galaxy A25", "Galaxy A35", "Galaxy A55"] },
        { id: "rep-sam-a-antigo", icon: "smartphone", label: "Galaxy A anterior", sub: "A03 ao A54", nextStep: "issue_type", variants: ["Galaxy A03", "Galaxy A04", "Galaxy A12", "Galaxy A13", "Galaxy A14", "Galaxy A22", "Galaxy A23", "Galaxy A24", "Galaxy A32", "Galaxy A33", "Galaxy A34", "Galaxy A52", "Galaxy A53", "Galaxy A54"] },
        { id: "rep-sam-z-fold-flip", icon: "box", label: "Galaxy Z Fold ou Z Flip", sub: "Dobráveis", nextStep: "issue_type", variants: ["Galaxy Z Fold7", "Galaxy Z Fold6", "Galaxy Z Fold5", "Galaxy Z Fold4", "Galaxy Z Fold3", "Galaxy Z Flip7", "Galaxy Z Flip6", "Galaxy Z Flip5", "Galaxy Z Flip4", "Galaxy Z Flip3"] },
        { id: "rep-sam-nao-sei", icon: "message", label: "Não sei o modelo", sub: "Sem problema: o técnico identifica na loja", nextStep: "issue_type" },
        { id: "rep-sam-outro", icon: "tools", label: "Outro modelo Samsung", sub: "Linha M, Note, tablet… digite o modelo", nextStep: "issue_type", input: true, inputPlaceholder: "Ex.: Galaxy M54, Galaxy Note 20" }
      ]
    },
    {
      id: "repair_xiaomi_models",
      title: "Qual é o modelo do seu Xiaomi?",
      subtitle: "Toque na linha e escolha o modelo exato.",
      hint: "Não sabe o modelo? Toque em \"Não sei o modelo\" no fim da lista, ou veja em Configurações › Sobre o telefone.",
      shortLabel: "Modelo Xiaomi",
      options: [
        { id: "rep-xiao-note-15-17", icon: "sparkles", label: "Redmi Note 15 ou 17", sub: "Normal, 5G, Pro, Pro+ ou Pro Max", nextStep: "issue_type", variants: ["Redmi Note 17", "Redmi Note 17 5G", "Redmi Note 17 Pro 5G", "Redmi Note 17 Pro Max 5G", "Redmi Note 15", "Redmi Note 15 5G", "Redmi Note 15 Pro 5G", "Redmi Note 15 Pro+ 5G"] },
        { id: "rep-xiao-note-14", icon: "sparkles", label: "Redmi Note 14", sub: "Note 14, 14 5G, 14 Pro ou 14 Pro+", nextStep: "issue_type", variants: ["Redmi Note 14", "Redmi Note 14 5G", "Redmi Note 14 Pro", "Redmi Note 14 Pro 5G", "Redmi Note 14 Pro+"] },
        { id: "rep-xiao-note-13", icon: "sparkles", label: "Redmi Note 13", sub: "Note 13, 13 5G, 13 Pro ou 13 Pro+", nextStep: "issue_type", variants: ["Redmi Note 13", "Redmi Note 13 5G", "Redmi Note 13 Pro", "Redmi Note 13 Pro 5G", "Redmi Note 13 Pro+"] },
        { id: "rep-xiao-note-12", icon: "smartphone", label: "Redmi Note 12", sub: "Note 12, 12 5G, 12S, 12 Pro ou 12 Pro+", nextStep: "issue_type", variants: ["Redmi Note 12", "Redmi Note 12 5G", "Redmi Note 12S", "Redmi Note 12 Pro", "Redmi Note 12 Pro+"] },
        { id: "rep-xiao-note-10-11", icon: "smartphone", label: "Redmi Note 10 ou 11", sub: "Note 10, 10S, 10 Pro, 11, 11S ou 11 Pro", nextStep: "issue_type", variants: ["Redmi Note 11", "Redmi Note 11S", "Redmi Note 11 Pro", "Redmi Note 10", "Redmi Note 10S", "Redmi Note 10 Pro"] },
        { id: "rep-xiao-poco", icon: "box", label: "POCO", sub: "Linhas X, F, C e M", nextStep: "issue_type", variants: ["POCO X8 Pro Max", "POCO X8 Pro", "POCO F7", "POCO C85", "POCO C81 Pro", "POCO C71", "POCO X7 Pro", "POCO X7", "POCO X6 Pro", "POCO X6", "POCO X5 Pro", "POCO X5", "POCO X3 Pro", "POCO F6", "POCO F5", "POCO M6 Pro"] },
        { id: "rep-xiao-basico", icon: "smartphone", label: "Redmi (linha básica)", sub: "Redmi 17, 15, 15C, A7 Pro, 14C, 13C…", nextStep: "issue_type", variants: ["Redmi 17", "Redmi 15", "Redmi 15C", "Redmi A7 Pro", "Redmi 14C", "Redmi 13C", "Redmi 13", "Redmi 12C", "Redmi 12", "Redmi A3", "Redmi A2", "Redmi 10"] },
        { id: "rep-xiao-mi", icon: "sparkles", label: "Xiaomi (linha topo)", sub: "Xiaomi 14, 13, 13T, 12…", nextStep: "issue_type", variants: ["Xiaomi 14", "Xiaomi 14 Ultra", "Xiaomi 14T", "Xiaomi 13", "Xiaomi 13T", "Xiaomi 13T Pro", "Xiaomi 12", "Xiaomi 12T", "Xiaomi 11T"] },
        { id: "rep-xiao-nao-sei", icon: "message", label: "Não sei o modelo", sub: "Sem problema: o técnico identifica na loja", nextStep: "issue_type" },
        { id: "rep-xiao-outro", icon: "tools", label: "Outro modelo Xiaomi", sub: "Digite o modelo", nextStep: "issue_type", input: true, inputPlaceholder: "Ex.: Redmi 9A, Mi 11 Lite" }
      ]
    },
    {
      id: "repair_motorola_models",
      title: "Qual é o modelo do seu Motorola?",
      subtitle: "Toque na linha e escolha o modelo exato.",
      hint: "Não sabe o modelo? Toque em \"Não sei o modelo\" no fim da lista, ou veja em Configurações › Sobre o telefone.",
      shortLabel: "Modelo Motorola",
      options: [
        { id: "rep-moto-g-recente", icon: "smartphone", label: "Moto G recente", sub: "G04 ao G85", nextStep: "issue_type", variants: ["Moto G04", "Moto G05", "Moto G15", "Moto G24", "Moto G34", "Moto G54", "Moto G55", "Moto G75", "Moto G84", "Moto G85", "Moto G23", "Moto G53", "Moto G73"] },
        { id: "rep-moto-g-antigo", icon: "smartphone", label: "Moto G anterior", sub: "G20 ao G100", nextStep: "issue_type", variants: ["Moto G22", "Moto G32", "Moto G42", "Moto G52", "Moto G62", "Moto G82", "Moto G20", "Moto G30", "Moto G50", "Moto G60", "Moto G100"] },
        { id: "rep-moto-edge", icon: "sparkles", label: "Motorola Edge", sub: "Edge 20 ao Edge 50", nextStep: "issue_type", variants: ["Edge 50 Ultra", "Edge 50 Pro", "Edge 50 Fusion", "Edge 50 Neo", "Edge 40", "Edge 40 Neo", "Edge 30", "Edge 30 Pro", "Edge 20"] },
        { id: "rep-moto-e-razr", icon: "box", label: "Moto E ou Razr", sub: "Linha E e dobráveis Razr", nextStep: "issue_type", variants: ["Moto E13", "Moto E14", "Moto E22", "Moto E32", "Moto E40", "Razr 40", "Razr 40 Ultra", "Razr 50", "Razr 50 Ultra"] },
        { id: "rep-moto-nao-sei", icon: "message", label: "Não sei o modelo", sub: "Sem problema: o técnico identifica na loja", nextStep: "issue_type" },
        { id: "rep-moto-outro", icon: "tools", label: "Outro modelo Motorola", sub: "Digite o modelo", nextStep: "issue_type", input: true, inputPlaceholder: "Ex.: Moto One Fusion" }
      ]
    },
    {
      id: "repair_realme_models",
      title: "Qual é o modelo do seu Realme?",
      subtitle: "Toque na linha e escolha o modelo exato.",
      hint: "Não sabe o modelo? Toque em \"Não sei o modelo\" no fim da lista, ou veja em Configurações › Sobre o telefone.",
      shortLabel: "Modelo Realme",
      options: [
        { id: "rep-realme-note", icon: "smartphone", label: "Realme Note", sub: "Note 70, Note 60x, Note 60 ou Note 50", nextStep: "issue_type", variants: ["Realme Note 70", "Realme Note 60x", "Realme Note 60", "Realme Note 50"] },
        { id: "rep-realme-c", icon: "smartphone", label: "Realme C", sub: "C85 Pro, C75, C71, C67, C61, C55…", nextStep: "issue_type", variants: ["Realme C85 Pro", "Realme C75", "Realme C71", "Realme C67", "Realme C61", "Realme C55", "Realme C53"] },
        { id: "rep-realme-nao-sei", icon: "message", label: "Não sei o modelo", sub: "Sem problema: o técnico identifica na loja", nextStep: "issue_type" },
        { id: "rep-realme-outro", icon: "tools", label: "Outro modelo Realme", sub: "Digite o modelo", nextStep: "issue_type", input: true, inputPlaceholder: "Ex.: Realme 12 Pro" }
      ]
    },
    {
      id: "repair_other_model",
      type: "text_input",
      title: "Qual é o aparelho?",
      subtitle: "Digite a marca e o modelo, como aparece em Configurações › Sobre.",
      inputLabel: "Marca e modelo:",
      placeholder: "Ex.: iPad 9ª geração, LG K62, Realme C55",
      shortLabel: "Aparelho",
      nextStep: "issue_type"
    },
    {
      id: "issue_type",
      title: "Qual defeito o aparelho está apresentando?",
      subtitle: "Selecione o problema principal para fazermos a pré-avaliação:",
      shortLabel: "Defeito Principal",
      options: [
        { id: "tela", icon: "screenBroken", label: "Tela Quebrada / Sem Imagem / Touch Falhando", sub: "iPhone a partir de R$ 150 • Garantia: 1 ano iPhone, 6 meses Android", nextStep: "device_condition_status" },
        { id: "bateria", icon: "batteryCharging", label: "Bateria Descarregando Rápido / Aparelho Desliga", sub: "iPhone a partir de R$ 120 • Garantia de 6 meses", nextStep: "device_condition_status" },
        { id: "agua", icon: "waterDroplet", label: "Caiu na Água / Molhou (Desoxidação)", sub: "Tratamento químico de desoxidação urgente", nextStep: "device_condition_status" },
        { id: "placa", icon: "microchip", label: "Não Liga / Parou do Nada / Reparo em Placa", sub: "Diagnóstico avançado em laboratório técnico", nextStep: "device_condition_status" },
        { id: "conector_camera", icon: "plug", label: "Não Carrega / Câmera Embaçada / Áudio Ruim", sub: "Troca de conectores, microfones e lentes", nextStep: "device_condition_status" },
        { id: "outro_defeito", icon: "tools", label: "Outro problema não listado", sub: "Avaliação técnica gratuita no balcão", nextStep: "device_condition_status" }
      ]
    },
    {
      id: "device_condition_status",
      title: "Qual é a situação atual da tela e do aparelho?",
      subtitle: "Isso ajuda o técnico a saber se precisará trocar vidro, display completo ou periférico:",
      shortLabel: "Situação da Peça",
      options: [
        { id: "vidro-apenas", icon: "shieldCheck", label: "Dá imagem e touch funciona (só vidro trincado)", sub: "Imagem limpa sem manchas e toque respondendo perfeitamente", nextStep: "repair_history" },
        { id: "sem-imagem-touch", icon: "screenBroken", label: "Tela preta, listras coloridas ou touch falhando", sub: "Display danificado precisando de módulo frontal completo", nextStep: "repair_history" },
        { id: "desliga-sozinho", icon: "batteryCharging", label: "Aparelho desliga sozinho / só vive no carregador", sub: "Sintoma clássico de bateria viciada ou conector de carga", nextStep: "repair_history" },
        { id: "totalmente-apagado", icon: "microchip", label: "Não liga nada / apagado total", sub: "Requer análise em bancada para teste de consumo e curto", nextStep: "repair_history" },
        { id: "apenas-periferico", icon: "tools", label: "Liga normal, apenas o componente citado com falha", sub: "Câmera, som, microfone, tampa traseira ou conector", nextStep: "repair_history" }
      ]
    },
    {
      id: "repair_history",
      title: "O aparelho já foi aberto ou consertado anteriormente?",
      subtitle: "Importante para o técnico saber da integridade das vedações e peças internas:",
      shortLabel: "Histórico do Celular",
      options: [
        { id: "hist-original", icon: "shieldCheck", label: "Nunca foi aberto (100% original de fábrica)", sub: "Todas as peças, blindagens e selos originais de fábrica", nextStep: "urgency" },
        { id: "hist-tela-bateria", icon: "tools", label: "Já trocou tela ou bateria anteriormente", sub: "Já passou por manutenção em peças periféricas", nextStep: "urgency" },
        { id: "hist-outra-loja", icon: "tools", label: "Tentou consertar em outra assistência", sub: "Técnico avaliará se há danos adicionais na placa", nextStep: "urgency" },
        { id: "hist-nao-sei", icon: "message", label: "Não sei informar / comprei usado", sub: "Técnico fará checklist completo na entrada", nextStep: "urgency" }
      ]
    },
    {
      id: "urgency",
      title: "Qual é a sua urgência para o conserto?",
      subtitle: "Temos serviço de Reparo Express para a maioria dos serviços:",
      shortLabel: "Urgência do Conserto",
      options: [
        { id: "urgente-hoje", icon: "clock", label: "Urgente — Preciso para hoje (Reparo Express)", sub: "Serviço prioritário com retirada no mesmo dia", nextStep: "unit" },
        { id: "esta-semana", icon: "calendar", label: "Esta semana", sub: "Posso deixar para análise e orçamento formal", nextStep: "unit" },
        { id: "orcamento", icon: "message", label: "Apenas pesquisando valores", sub: "Quero saber estimativa de preço e prazos", nextStep: "unit" }
      ]
    },
    {
      id: "unit",
      title: "Em qual unidade em Petrolina você prefere ser atendido?",
      subtitle: "A Loja Principal é a Unidade Vila Eulália. Escolha onde prefere o atendimento:",
      shortLabel: "Loja de Preferência",
      options: [
        { id: "vilaEulalia", icon: "mapPin", label: "Unidade Vila Eulália (Loja Principal)", sub: "R. Srg. José N. de Amorim (José e Maria) • Nota 4.9", nextStep: "customer_name" },
        { id: "santaLuzia", icon: "mapPin", label: "Unidade Santa Luzia", sub: "Av. Pref. José Francisco de Albuquerque Cavalcante • Nota 5.0", nextStep: "customer_name" }
      ]
    },
    // O nome fica por último: como primeira pergunta, era onde mais gente desistia do quiz
    {
      id: "customer_name",
      type: "text_input",
      title: "Para terminar, qual é o seu nome?",
      subtitle: "Assim a loja já te chama pelo nome no WhatsApp.",
      shortLabel: "Nome do Cliente",
      nextStep: "finish"
    }
  ];

  const DEFAULT_CONFIG = {
    brandName: "Restaura Phone Brasil",
    brandSubtitle: "Celulares & Manutenção Especializada",
    instagramUrl: "https://www.instagram.com/restauraphonebrasil/",
    instagramUser: "@restauraphonebrasil",
    images: {
      heroBanner: "/assets/hero-banner-2026.jpg",
      tradeinBanner: "/assets/tradein-banner.jpg"
    },
    announcements: {
      heroBadge: "Novos & Seminovos • Assistência Especializada",
      marqueeText: "iPhone XR ao 18 Pro Max • Toda Linha Xiaomi Lacrada • Samsung Galaxy • Troca de Tela com Garantia • Bateria 100% Saúde • Seu Aparelho Usado na Troca • Unidade Vila Eulália (Loja Principal) • Unidade Santa Luzia • Até 18x Sem Juros no Cartão"
    },
    supabase: {
      url: "https://ntujbzsuesfgdlxfnbtk.supabase.co",
      anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im50dWpienN1ZXNmZ2RseGZuYnRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcwODAwMDgsImV4cCI6MjEwMjY1NjAwOH0.VSpN_q1e47izMA6D6p6YS9hoJSm8dvz8ulnCvXu3204"
    },
    // Prints reais de conversas no WhatsApp (nome completo e foto dos clientes removidos)
    feedbacks: [
      { id: "fb-elisangela", caption: "“Super indico o serviço de vocês. Estão de parabéns!”", img: "/assets/depoimento-elisangela.jpg" },
      { id: "fb-maria", caption: "A01 consertado: “Vocês são excelentes profissionais”", img: "/assets/depoimento-maria.jpg" },
      { id: "fb-rodrigo", caption: "K41s consertado: “Está funcionando super bem”", img: "/assets/depoimento-rodrigo.jpg" },
      { id: "fb-vera", caption: "G22 consertado: “O serviço ficou muito bom”", img: "/assets/depoimento-vera.jpg" }
    ],
    funnels: {
      buy: null,
      repair: null
    },
    tracking: {
      metaPixelId: "2607257762970282",
      googleTagId: "",
      googleAdsId: "",
      googleAdsConvCompra: "",
      googleAdsConvConserto: "",
      googleAdsConvWhatsapp: ""
    },
    units: {
      vilaEulalia: {
        id: "vilaEulalia",
        name: "Vila Eulália",
        address: "R. Srg. José N. de Amorim - José e Maria, Petrolina - PE, 56320-080",
        phone: "(87) 98846-2254",
        phoneRaw: "5587988462254",
        whatsapp: "5587988462254",
        mapsUrl: "https://www.google.com/maps/place/R.+Srg.+Jos%C3%A9+N.+de+Amorim+-+Jos%C3%A9+e+Maria,+Petrolina+-+PE,+56320-080",
        rating: "4.9",
        reviews: "151 avaliações",
        hours: "Seg a Sáb: 08h às 19h"
      },
      santaLuzia: {
        id: "santaLuzia",
        name: "Santa Luzia",
        address: "Av. Pref. José Francisco de Albuquerque Cavalcante - Santa Luzia, Petrolina - PE, 56300-000",
        phone: "(87) 98875-9176",
        phoneRaw: "5587988759176",
        whatsapp: "5587988759176",
        mapsUrl: "https://www.google.com/maps/place/Av.+Pref.+Jos%C3%A9+Francisco+de+Albuquerque+Cavalcante+-+Santa+Luzia,+Petrolina+-+PE,+56300-000",
        rating: "5.0",
        reviews: "86 avaliações",
        hours: "Seg a Sáb: 08h às 19h"
      }
    },
    // Catálogo: uma linha por família de aparelho, com as variantes (ex.: 15, 15 Pro, 15 Pro Max).
    // brand = apple | samsung | xiaomi | motorola; conditions = "novo" e/ou "seminovo";
    // quizModel = opção correspondente no funil de compra.
    products: [
      {
        id: "iphone-18", brand: "apple", category: "apple",
        title: "iPhone 18", badge: "Lançamento", kicker: "Chip A20 Pro",
        desc: "Lançamento de setembro de 2026: por enquanto só nas versões Pro e Pro Max.",
        conditions: ["novo"],
        specs: { garantia: "1 ano Apple" }, img: "",
        variants: [
          { name: "iPhone 18 Pro", quizModel: "ip-18", highlights: ["Chip A20 Pro", "Tela 120 Hz", "Câmera 48 MP"] },
          { name: "iPhone 18 Pro Max", quizModel: "ip-18", highlights: ["Tela 6,9\" 120 Hz", "Chip A20 Pro", "Teleobjetiva 48 MP"] }
        ]
      },
      {
        id: "iphone-17", brand: "apple", category: "apple",
        title: "iPhone 17", badge: "Novo", kicker: "Chip A19",
        desc: "Linha 2025 com tela de 120 Hz em todos os modelos, incluindo o fino iPhone Air.",
        conditions: ["novo", "seminovo"],
        specs: { garantia: "1 ano (novo) • 90 dias (seminovo)" }, img: "",
        variants: [
          { name: "iPhone 17e", quizModel: "ip-17", highlights: ["Tela 6,1\"", "Chip A19", "Câmera 48 MP"] },
          { name: "iPhone 17", quizModel: "ip-17", highlights: ["Tela 6,3\" 120 Hz", "Chip A19", "Câmera 48 MP"] },
          { name: "iPhone Air", quizModel: "ip-17", highlights: ["O iPhone mais fino", "Tela 6,5\" 120 Hz", "Chip A19 Pro"] },
          { name: "iPhone 17 Pro", quizModel: "ip-17", highlights: ["Tela 6,3\" 120 Hz", "Chip A19 Pro", "Teleobjetiva 48 MP"] },
          { name: "iPhone 17 Pro Max", quizModel: "ip-17", highlights: ["Tela 6,9\" 120 Hz", "Chip A19 Pro", "Maior bateria da linha"] }
        ]
      },
      {
        id: "iphone-16", brand: "apple", category: "apple",
        title: "iPhone 16", badge: "", kicker: "Controle da Câmera",
        desc: "Linha 2024 com Controle da Câmera.",
        conditions: ["novo", "seminovo"],
        specs: { garantia: "1 ano (novo) • 90 dias (seminovo)" }, img: "",
        variants: [
          { name: "iPhone 16e", quizModel: "ip-16", highlights: ["Tela 6,1\"", "Chip A18", "Câmera 48 MP"] },
          { name: "iPhone 16", quizModel: "ip-16", highlights: ["Tela 6,1\"", "Chip A18", "Câmera 48 MP"] },
          { name: "iPhone 16 Plus", quizModel: "ip-16", highlights: ["Tela 6,7\"", "Chip A18", "Câmera 48 MP"] },
          { name: "iPhone 16 Pro", quizModel: "ip-16", highlights: ["Tela 6,3\" 120 Hz", "Chip A18 Pro", "Zoom óptico 5x"] },
          { name: "iPhone 16 Pro Max", quizModel: "ip-16", highlights: ["Tela 6,9\" 120 Hz", "Chip A18 Pro", "Maior bateria da linha"] }
        ]
      },
      {
        id: "iphone-15", brand: "apple", category: "apple",
        title: "iPhone 15", badge: "Mais procurado", kicker: "USB-C",
        desc: "Primeira linha com USB-C; versões Pro em titânio.",
        conditions: ["novo", "seminovo"],
        specs: { garantia: "Até 90 dias" }, img: "",
        variants: [
          { name: "iPhone 15", quizModel: "ip-15", highlights: ["Tela 6,1\"", "Chip A16", "USB-C"] },
          { name: "iPhone 15 Plus", quizModel: "ip-15", highlights: ["Tela 6,7\"", "Chip A16", "USB-C"] },
          { name: "iPhone 15 Pro", quizModel: "ip-15", highlights: ["Tela 6,1\" 120 Hz", "Chip A17 Pro", "Titânio"] },
          { name: "iPhone 15 Pro Max", quizModel: "ip-15", highlights: ["Tela 6,7\" 120 Hz", "Chip A17 Pro", "Zoom óptico 5x"] }
        ]
      },
      {
        id: "iphone-14", brand: "apple", category: "seminovos",
        title: "iPhone 14", badge: "Custo-benefício", kicker: "Seminovo revisado",
        desc: "Ótima bateria e câmeras excelentes por um preço mais acessível.",
        conditions: ["seminovo"],
        specs: { garantia: "Até 90 dias" }, img: "",
        variants: [
          { name: "iPhone 14", quizModel: "ip-14", highlights: ["Tela 6,1\"", "Chip A15", "Bateria revisada"] },
          { name: "iPhone 14 Plus", quizModel: "ip-14", highlights: ["Tela 6,7\"", "Chip A15", "Bateria revisada"] },
          { name: "iPhone 14 Pro", quizModel: "ip-14", highlights: ["Tela 6,1\" 120 Hz", "Chip A16", "Câmera 48 MP"] },
          { name: "iPhone 14 Pro Max", quizModel: "ip-14", highlights: ["Tela 6,7\" 120 Hz", "Chip A16", "Câmera 48 MP"] }
        ]
      },
      {
        id: "iphone-13", brand: "apple", category: "seminovos",
        title: "iPhone 13", badge: "Custo-benefício", kicker: "Seminovo revisado",
        desc: "O iPhone com melhor custo-benefício para o dia a dia.",
        conditions: ["seminovo"],
        specs: { garantia: "Até 90 dias" }, img: "",
        variants: [
          { name: "iPhone 13 mini", quizModel: "ip-13", highlights: ["Tela 5,4\"", "Chip A15", "Compacto"] },
          { name: "iPhone 13", quizModel: "ip-13", highlights: ["Tela 6,1\"", "Chip A15", "Bateria revisada"] },
          { name: "iPhone 13 Pro", quizModel: "ip-13", highlights: ["Tela 6,1\" 120 Hz", "Chip A15", "Zoom óptico 3x"] },
          { name: "iPhone 13 Pro Max", quizModel: "ip-13", highlights: ["Tela 6,7\" 120 Hz", "Chip A15", "Zoom óptico 3x"] }
        ]
      },
      {
        id: "iphone-12", brand: "apple", category: "seminovos",
        title: "iPhone 12", badge: "Menor preço", kicker: "Seminovo revisado",
        desc: "A porta de entrada para o iPhone, já com 5G e tela OLED.",
        conditions: ["seminovo"],
        specs: { garantia: "Até 90 dias" }, img: "",
        variants: [
          { name: "iPhone 12 mini", quizModel: "ip-12", highlights: ["Tela 5,4\" OLED", "Chip A14", "5G"] },
          { name: "iPhone 12", quizModel: "ip-12", highlights: ["Tela 6,1\" OLED", "Chip A14", "5G"] },
          { name: "iPhone 12 Pro", quizModel: "ip-12", highlights: ["Tela 6,1\" OLED", "Chip A14", "Câmera tripla"] },
          { name: "iPhone 12 Pro Max", quizModel: "ip-12", highlights: ["Tela 6,7\" OLED", "Chip A14", "Câmera tripla"] }
        ]
      },
      {
        id: "iphone-11", brand: "apple", category: "seminovos",
        title: "iPhone 11", badge: "", kicker: "Seminovo revisado",
        desc: "O iPhone mais acessível da vitrine, com câmera dupla ou tripla.",
        conditions: ["seminovo"],
        specs: { garantia: "Até 90 dias" }, img: "",
        variants: [
          { name: "iPhone 11", quizModel: "ip-11", highlights: ["Tela 6,1\"", "Chip A13", "Câmera dupla"] },
          { name: "iPhone 11 Pro", quizModel: "ip-11", highlights: ["Tela 5,8\" OLED", "Chip A13", "Câmera tripla"] },
          { name: "iPhone 11 Pro Max", quizModel: "ip-11", highlights: ["Tela 6,5\" OLED", "Chip A13", "Câmera tripla"] }
        ]
      },
      {
        id: "galaxy-s24", brand: "samsung", category: "android",
        title: "Galaxy S24", badge: "Top de linha", kicker: "Galaxy AI",
        desc: "Linha topo da Samsung com Galaxy AI.",
        conditions: ["novo", "seminovo"],
        specs: { garantia: "Até 90 dias" }, img: "",
        variants: [
          { name: "Galaxy S24", quizModel: "sam-s24", highlights: ["Tela 6,2\"", "Galaxy AI", "Câmera 50 MP"] },
          { name: "Galaxy S24+", quizModel: "sam-s24", highlights: ["Tela 6,7\"", "Galaxy AI", "Câmera 50 MP"] },
          { name: "Galaxy S24 Ultra", quizModel: "sam-s24", highlights: ["Tela 6,8\"", "Câmera 200 MP", "S Pen inclusa"] }
        ]
      },
      {
        id: "galaxy-a55", brand: "samsung", category: "android",
        title: "Galaxy A55 5G", badge: "", kicker: "Intermediário premium",
        desc: "Design em metal e vidro, tela fluida e bateria para dois dias.",
        conditions: ["novo"],
        specs: { garantia: "Garantia de loja" }, img: "",
        variants: [
          { name: "Galaxy A55 5G", quizModel: "sam-a55-a35", highlights: ["Tela 6,6\" 120 Hz", "Resistente à água (IP67)", "Bateria 5000 mAh"] }
        ]
      },
      {
        id: "redmi-note-17", brand: "xiaomi", category: "android",
        title: "Redmi Note 17", badge: "Linha nova", kicker: "4G e 5G",
        desc: "A linha Note mais recente, do modelo de entrada ao Pro Max.",
        conditions: ["novo"],
        specs: { garantia: "Garantia de loja" }, img: "",
        variants: [
          { name: "Redmi Note 17", quizModel: "xiao-note-17", highlights: ["128 GB", "4 GB de RAM", "4G"] },
          { name: "Redmi Note 17 5G", quizModel: "xiao-note-17", highlights: ["128 ou 256 GB", "6 GB de RAM", "5G com NFC"] },
          { name: "Redmi Note 17 Pro 5G", quizModel: "xiao-note-17", highlights: ["256 ou 512 GB", "8 GB de RAM", "5G com NFC"] },
          { name: "Redmi Note 17 Pro Max 5G", quizModel: "xiao-note-17", highlights: ["256 ou 512 GB", "8 GB de RAM", "5G com NFC"] }
        ]
      },
      {
        id: "redmi-note-15", brand: "xiaomi", category: "android",
        title: "Redmi Note 15", badge: "Mais vendido", kicker: "4G e 5G",
        desc: "Linha Note com ótimo custo-benefício, com versões Pro e Pro+.",
        conditions: ["novo"],
        specs: { garantia: "Garantia de loja" }, img: "",
        variants: [
          { name: "Redmi Note 15", quizModel: "xiao-note-15", highlights: ["128 ou 256 GB", "6 ou 8 GB de RAM", "4G"] },
          { name: "Redmi Note 15 5G", quizModel: "xiao-note-15", highlights: ["128 GB", "6 GB de RAM", "5G"] },
          { name: "Redmi Note 15 Pro 5G", quizModel: "xiao-note-15", highlights: ["256 ou 512 GB", "8 ou 12 GB de RAM", "5G com NFC"] },
          { name: "Redmi Note 15 Pro+ 5G", quizModel: "xiao-note-15", highlights: ["256 ou 512 GB", "8 ou 12 GB de RAM", "5G com NFC"] }
        ]
      },
      {
        id: "redmi-entrada", brand: "xiaomi", category: "android",
        title: "Redmi", badge: "Preço baixo", kicker: "Linha de entrada",
        desc: "Celulares Xiaomi para o dia a dia, com o menor preço da marca.",
        conditions: ["novo"],
        specs: { garantia: "Garantia de loja" }, img: "",
        variants: [
          { name: "Redmi 17", quizModel: "xiao-redmi", highlights: ["128 ou 256 GB", "4 ou 6 GB de RAM"] },
          { name: "Redmi 15", quizModel: "xiao-redmi", highlights: ["128 GB", "6 GB de RAM"] },
          { name: "Redmi 15C", quizModel: "xiao-redmi", highlights: ["128 ou 256 GB", "4 ou 8 GB de RAM"] },
          { name: "Redmi A7 Pro", quizModel: "xiao-redmi", highlights: ["64 ou 128 GB", "4 GB de RAM"] }
        ]
      },
      {
        id: "poco-x8", brand: "xiaomi", category: "android",
        title: "POCO X8", badge: "Desempenho", kicker: "Pro e Pro Max",
        desc: "Linha POCO para quem quer desempenho em jogos e uso pesado.",
        conditions: ["novo"],
        specs: { garantia: "Garantia de loja" }, img: "",
        variants: [
          { name: "POCO X8 Pro", quizModel: "xiao-poco", highlights: ["256 ou 512 GB", "8 ou 12 GB de RAM", "NFC"] },
          { name: "POCO X8 Pro Max", quizModel: "xiao-poco", highlights: ["256 ou 512 GB", "12 GB de RAM", "NFC"] }
        ]
      },
      {
        id: "poco-f7", brand: "xiaomi", category: "android",
        title: "POCO F7", badge: "", kicker: "256 GB • 12 GB de RAM",
        desc: "O POCO mais potente da loja.",
        conditions: ["novo"],
        specs: { garantia: "Garantia de loja" }, img: "",
        variants: [
          { name: "POCO F7", quizModel: "xiao-poco", highlights: ["256 GB", "12 GB de RAM", "NFC"] }
        ]
      },
      {
        id: "poco-c", brand: "xiaomi", category: "android",
        title: "POCO C", badge: "Preço baixo", kicker: "C85, C81 Pro e C71",
        desc: "POCO de entrada com bom armazenamento pelo preço.",
        conditions: ["novo"],
        specs: { garantia: "Garantia de loja" }, img: "",
        variants: [
          { name: "POCO C85", quizModel: "xiao-poco-c", highlights: ["128 ou 256 GB", "6 ou 8 GB de RAM"] },
          { name: "POCO C81 Pro", quizModel: "xiao-poco-c", highlights: ["128 ou 256 GB", "4 GB de RAM"] },
          { name: "POCO C71", quizModel: "xiao-poco-c", highlights: ["64 ou 128 GB", "4 GB de RAM"] }
        ]
      },
      {
        id: "realme-note", brand: "realme", category: "android",
        title: "Realme Note", badge: "Preço baixo", kicker: "Note 70 e Note 60x",
        desc: "Realme de entrada para o dia a dia, com garantia do fabricante.",
        conditions: ["novo"],
        specs: { garantia: "1 ano de fábrica" }, img: "",
        variants: [
          { name: "Realme Note 70", highlights: ["128 ou 256 GB", "4 ou 8 GB de RAM"] },
          { name: "Realme Note 60x", highlights: ["64 ou 128 GB", "4 GB de RAM"] }
        ]
      },
      {
        id: "realme-c", brand: "realme", category: "android",
        title: "Realme C", badge: "", kicker: "C85 Pro e C71",
        desc: "Linha C da Realme, com NFC para pagar por aproximação.",
        conditions: ["novo"],
        specs: { garantia: "1 ano de fábrica" }, img: "",
        variants: [
          { name: "Realme C85 Pro", highlights: ["256 GB", "8 GB de RAM", "NFC"] },
          { name: "Realme C71", highlights: ["128 GB", "4 GB de RAM", "NFC"] }
        ]
      }
    ]
  };


  // Catálogo por modelo: listas salvas no formato antigo (cards agrupados, sem "brand")
  // são ignoradas para não voltar a exibir a vitrine misturada.
  function isModelCatalog(list) {
    return Array.isArray(list) && list.length > 0 && list.every(p => p && p.brand) && list.some(p => Array.isArray(p.variants));
  }

  // Funil de manutenção com modelos exatos (opções com "variants")
  function hasExactModelOptions(steps) {
    return Array.isArray(steps) && steps.some(s => (s.options || []).some(o => Array.isArray(o.variants) && o.variants.length));
  }

  // Descobre a marca pelo nome do modelo (usado em aparelhos cadastrados pelo painel)
  function detectBrand(title, category) {
    const t = (title || '').toLowerCase();
    if (/iphone|apple|ipad/.test(t)) return 'apple';
    if (/galaxy|samsung/.test(t)) return 'samsung';
    if (/xiaomi|redmi|poco|\bmi\b/.test(t)) return 'xiaomi';
    if (/realme/.test(t)) return 'realme';
    if (/moto|motorola|edge/.test(t)) return 'motorola';
    return category === 'apple' ? 'apple' : 'outros';
  }

  // Carrega configuração salva ou default (com migração de segurança)
  function loadConfig() {
    try {
      const saved = localStorage.getItem('restaura_config_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        delete parsed.adminPinHash; // login do painel agora é pelo Supabase Auth
        delete parsed.adminPin;
        const config = Object.assign({}, DEFAULT_CONFIG, parsed);
        config.images = Object.assign({}, DEFAULT_CONFIG.images, parsed.images || {});
        if (!config.images.heroBanner || config.images.heroBanner === "/assets/apple-showcase.jpg") {
          config.images.heroBanner = DEFAULT_CONFIG.images.heroBanner;
        }
        if (isModelCatalog(parsed.products)) {
          config.products = parsed.products;
        }
        config.supabase = Object.assign({}, DEFAULT_CONFIG.supabase, parsed.supabase || {});
        // IDs de rastreamento vazios salvos no navegador não apagam os que estão no código
        const savedTracking = Object.fromEntries(Object.entries(parsed.tracking || {}).filter(([, v]) => v));
        config.tracking = Object.assign({}, DEFAULT_CONFIG.tracking, savedTracking);
        if (!config.supabase.url && DEFAULT_CONFIG.supabase.url) {
          config.supabase.url = DEFAULT_CONFIG.supabase.url;
          config.supabase.anonKey = DEFAULT_CONFIG.supabase.anonKey;
        }
        // Ignora a lista antiga salva no navegador, que usava imagens de exemplo no lugar de prints reais
        const placeholderPrints = ['/assets/instagram-profile-gbwah4ys.jpg', '/assets/apple-showcase.jpg', '/assets/tradein-banner.jpg'];
        const hasPlaceholder = Array.isArray(parsed.feedbacks) && parsed.feedbacks.some(fb => placeholderPrints.includes(fb && fb.img));
        if (Array.isArray(parsed.feedbacks) && parsed.feedbacks.length && !hasPlaceholder) {
          config.feedbacks = parsed.feedbacks;
        } else {
          config.feedbacks = JSON.parse(JSON.stringify(DEFAULT_CONFIG.feedbacks || []));
        }
        config.funnels = Object.assign({}, DEFAULT_CONFIG.funnels, parsed.funnels || {});
        const FUNNEL_VERSION = 14;
        if (!parsed.funnel_version || parsed.funnel_version < FUNNEL_VERSION || !config.funnels.buy || !config.funnels.buy.some(st => st.id === 'android_brand')) {
          config.funnels.buy = JSON.parse(JSON.stringify(DEFAULT_BUY_FUNNEL));
          config.funnels.repair = JSON.parse(JSON.stringify(DEFAULT_REPAIR_FUNNEL));
          config.funnel_version = FUNNEL_VERSION;
          saveConfig(config);
        }
        return config;
      }
    } catch (e) {
      console.warn('Erro ao carregar config local:', e);
    }
    return DEFAULT_CONFIG;
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem('restaura_config_v1', JSON.stringify(cfg));
    } catch (e) {
      console.error('Erro ao salvar config:', e);
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        alert("Aviso: Limite de armazenamento atingido. As fotos enviadas foram ajustadas automaticamente para salvar com sucesso.");
      }
    }
  }

  let AppConfig = loadConfig();

  // =========================================================
  // SUPABASE CLOUD & CRM LEAD DISPATCH ENGINE
  // =========================================================
  let supabaseClient = null;

  function initSupabase() {
    if (window.supabase && AppConfig.supabase && AppConfig.supabase.url && AppConfig.supabase.anonKey) {
      try {
        // Login do painel fica só nesta janela (sessionStorage): fechou o navegador, precisa entrar de novo.
        // Apaga logins antigos que versões anteriores do site guardavam para sempre no navegador.
        try {
          Object.keys(localStorage).forEach(k => { if (/^sb-.+-auth-token/.test(k)) localStorage.removeItem(k); });
        } catch (e) { /* navegador sem localStorage */ }
        supabaseClient = window.supabase.createClient(AppConfig.supabase.url, AppConfig.supabase.anonKey, {
          auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true },
          global: { fetch: fetchQueSobreviveASaida }
        });
        console.log("Supabase Cloud inicializado com sucesso.");
      } catch (err) {
        console.warn("Aviso ao conectar Supabase:", err);
      }
    }
  }

  // Se o nome é a primeira etapa, leva para o fim e religa os caminhos que terminavam o quiz
  function moveNameStepToEnd(steps) {
    if (!Array.isArray(steps) || steps.length < 2 || !steps[0] || steps[0].id !== 'customer_name') return steps;
    const rest = steps.slice(1).map(st => Object.assign({}, st,
      st.nextStep === 'finish' ? { nextStep: 'customer_name' } : {},
      Array.isArray(st.options) ? { options: st.options.map(o => o.nextStep === 'finish' ? Object.assign({}, o, { nextStep: 'customer_name' }) : o) } : {}
    ));
    const nameStep = DEFAULT_BUY_FUNNEL.find(st => st.id === 'customer_name');
    return rest.concat([Object.assign({}, nameStep)]);
  }

  async function syncFromSupabase() {
    if (!supabaseClient) return;
    try {
      const { data, error } = await supabaseClient.from('site_config').select('*').eq('id', 'main').single();
      if (data && !error) {
        let changed = false;
        if (data.funnels && typeof data.funnels === 'object' && Object.keys(data.funnels).length > 0) {
          const remote = Object.assign({}, data.funnels);
          // Funil de manutenção salvo antes dos modelos exatos: mantém o novo padrão
          if (!hasExactModelOptions(remote.repair)) delete remote.repair;
          // Funil de compra salvo antes dos modelos exatos e da cor: mantém o novo padrão
          if (!Array.isArray(remote.buy) || !remote.buy.some(st => st.id === 'android_brand')) delete remote.buy;
          // Funil salvo no painel quando o nome ainda era a primeira pergunta: passa para o fim
          ['buy', 'repair'].forEach(m => { if (remote[m]) remote[m] = moveNameStepToEnd(remote[m]); });
          AppConfig.funnels = Object.assign({}, AppConfig.funnels, remote);
          changed = true;
        }
        if (isModelCatalog(data.products)) {
          AppConfig.products = data.products;
          changed = true;
        }
        if (data.announcements) {
          AppConfig.announcements = Object.assign({}, AppConfig.announcements, data.announcements);
          changed = true;
        }
        if (data.images) {
          AppConfig.images = Object.assign({}, AppConfig.images, data.images);
          changed = true;
        }
        if (data.units) {
          AppConfig.units = Object.assign({}, AppConfig.units, data.units);
          changed = true;
        }
        // Lista vazia no banco não apaga os prints reais que estão no código
        if (Array.isArray(data.feedbacks) && data.feedbacks.length) {
          AppConfig.feedbacks = data.feedbacks;
          changed = true;
        }
        if (data.tracking && typeof data.tracking === 'object') {
          // Campo vazio no banco não apaga o ID que já está no código
          const savedTracking = Object.fromEntries(Object.entries(data.tracking).filter(([, v]) => v));
          AppConfig.tracking = Object.assign({}, AppConfig.tracking, savedTracking);
          initTrackingScripts();
          changed = true;
        }
        if (changed) {
          localStorage.setItem('restaura_config_v1', JSON.stringify(AppConfig));
          renderCatalog();
          renderFeedbacksGallery();
          updateDomTexts();
          console.log("Configurações atualizadas do Supabase Cloud em tempo real.");
        }
      }
    } catch(err) {
      console.warn("Sincronização em background do Supabase:", err);
    }
  }

  async function syncToSupabase(cfg) {
    if (!supabaseClient) return;
    try {
      const payload = {
        id: 'main',
        funnels: cfg.funnels || {},
        products: cfg.products || [],
        announcements: cfg.announcements || {},
        images: cfg.images || {},
        units: cfg.units || {},
        feedbacks: cfg.feedbacks || [],
        tracking: cfg.tracking || {},
        updated_at: new Date().toISOString()
      };
      const { error } = await supabaseClient.from('site_config').upsert([payload]);
      if (error) throw error;
      return true;
    } catch(err) {
      console.warn("Aviso ao gravar config no Supabase:", err);
      return false;
    }
  }

  // =========================================================
  // 2. RASTREAMENTO DE ORIGEM DOS LEADS (UTM, GCLID, FBCLID)
  // =========================================================
  // Guarda de onde a pessoa veio por 90 dias no próprio celular dela.
  // "primeiro" = o primeiro anúncio/link que trouxe; "ultimo" = o mais recente.
  // Assim, se ela clica no anúncio hoje e só chama no WhatsApp amanhã, a origem não se perde.
  const TRAFFIC_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  const TRAFFIC_STORE = 'restaura_origem_v1';
  const TRAFFIC_TTL = 90 * 24 * 60 * 60 * 1000;

  function classifySource(t, referrer) {
    if (t.gclid || t.gbraid || t.wbraid) return 'Google Ads';
    const src = (t.utm_source || '').toLowerCase();
    const med = (t.utm_medium || '').toLowerCase();
    const paid = /cpc|ppc|paid|pago|ads|anuncio|trafego/.test(med);
    // Link da bio ou de post: o Instagram põe fbclid também em clique que não é de anúncio
    const organic = /link_in_bio|bio|organic|social/.test(((t.utm_content || '') + ' ' + med).toLowerCase());
    if (src) {
      if (/google|adwords|youtube/.test(src) && (paid || !med)) return 'Google Ads';
      if (/facebook|^fb$|instagram|^ig$|meta/.test(src)) return paid || (!med && !organic) ? 'Meta Ads' : (src.startsWith('i') ? 'Instagram' : 'Facebook');
      return t.utm_source;
    }
    if (referrer) {
      let host = '';
      try { host = new URL(referrer).hostname.replace(/^www\./, ''); } catch (e) {}
      if (/google\./.test(host)) return 'Google (orgânico)';
      if (/instagram\./.test(host)) return 'Instagram';
      if (/facebook\.|fb\.me/.test(host)) return 'Facebook';
      if (host) return host;
    }
    if (t.fbclid) return 'Instagram/Facebook'; // veio da Meta, mas sem UTM: não dá para dizer que foi anúncio
    return 'Direto';
  }

  function captureTrafficSource() {
    const params = new URLSearchParams(window.location.search);
    const fresh = {};
    TRAFFIC_KEYS.forEach(k => {
      const v = params.get(k);
      if (v) fresh[k] = v.slice(0, 150);
    });
    const ref = document.referrer && !document.referrer.includes(window.location.hostname) ? document.referrer : '';

    let store = null;
    try {
      store = JSON.parse(localStorage.getItem(TRAFFIC_STORE) || 'null');
      if (store && (!store.saved_at || Date.now() - store.saved_at > TRAFFIC_TTL)) store = null;
    } catch (e) { store = null; }

    const hasFresh = Object.keys(fresh).length > 0;
    if (!store || hasFresh) {
      const touch = Object.assign({}, fresh, {
        origem: classifySource(fresh, ref),
        referrer: ref.slice(0, 200),
        pagina: (window.location.pathname + window.location.search).slice(0, 200),
        em: new Date().toISOString()
      });
      store = store ? Object.assign(store, { ultimo: touch }) : { primeiro: touch, ultimo: touch };
      store.saved_at = Date.now();
      try { localStorage.setItem(TRAFFIC_STORE, JSON.stringify(store)); } catch (e) {}
    }
    return store;
  }

  const TrafficData = captureTrafficSource();

  function getTrafficParameters() {
    return (TrafficData && TrafficData.ultimo) || {};
  }

  // Código curto de cada atendimento (ex.: RP-K7Q2M). Vai na mensagem do WhatsApp
  // e no Supabase, para ligar a conversa à campanha que trouxe o cliente.
  function newLeadCode() {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let out = '';
    const bytes = (window.crypto && window.crypto.getRandomValues) ? window.crypto.getRandomValues(new Uint8Array(5)) : Array.from({ length: 5 }, () => Math.floor(Math.random() * 256));
    bytes.forEach(b => { out += chars[b % chars.length]; });
    return 'RP-' + out;
  }

  // Linha final da mensagem do WhatsApp: código + origem (+ campanha)
  function formatTrackingFooter(code) {
    const t = getTrafficParameters();
    const parts = [t.origem || 'Direto'];
    if (t.utm_campaign) parts.push(t.utm_campaign);
    return `\n\n🔖 Código do atendimento: *${code}* (${parts.join(' · ')})`;
  }

  // Cookies da Meta (_fbp e _fbc). Se o _fbc não existir mas o cliente veio de um anúncio,
  // monta o valor a partir do fbclid guardado (formato fb.1.<timestamp>.<fbclid>).
  function getMetaBrowserIds() {
    const cookie = (name) => {
      const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    };
    const fbp = cookie('_fbp');
    let fbc = cookie('_fbc');
    if (!fbc) {
      const touch = [TrafficData && TrafficData.ultimo, TrafficData && TrafficData.primeiro].find(t => t && t.fbclid);
      if (touch) {
        const ts = Date.parse(touch.em) || Date.now();
        fbc = `fb.1.${ts}.${touch.fbclid}`;
      }
    }
    return { fbp: fbp.slice(0, 200), fbc: fbc.slice(0, 300) };
  }

  // O WhatsApp abre na mesma janela, então a página pode sair antes de a gravação terminar.
  // "keepalive" faz o navegador concluir a gravação do lead e do funil mesmo assim.
  function fetchQueSobreviveASaida(url, options) {
    const gravacao = options && options.method === 'POST' && /\/rest\/v1\/(leads|quiz_eventos)\b/.test(String(url));
    return window.fetch(url, gravacao ? Object.assign({}, options, { keepalive: true }) : options);
  }

  // Lead cujo aviso à Meta pelo servidor ainda não saiu. Se o cliente foi para o WhatsApp
  // antes disso, o aviso é enviado quando ele voltar ao site (o servidor aceita por 1 hora
  // e só conta uma vez por código).
  const LEAD_PENDENTE_KEY = 'restaura_lead_pendente';
  function setPendingServerLead(code) {
    try { localStorage.setItem(LEAD_PENDENTE_KEY, JSON.stringify({ code, em: Date.now() })); } catch (e) {}
  }
  function clearPendingServerLead() {
    try { localStorage.removeItem(LEAD_PENDENTE_KEY); } catch (e) {}
  }
  function resendPendingServerLead() {
    try {
      const p = JSON.parse(localStorage.getItem(LEAD_PENDENTE_KEY) || 'null');
      if (!p) return;
      clearPendingServerLead();
      if (p.code && Date.now() - p.em < 55 * 60 * 1000) sendServerLead(p.code);
    } catch (e) {}
  }

  // Manda o mesmo "Lead" também pelo servidor (Edge Function meta-conversoes).
  // Usa o código RP como ID, igual ao Pixel, então a Meta não conta em dobro.
  // Se a função ainda não estiver publicada, só falha em silêncio.
  function sendServerLead(code) {
    const sb = AppConfig.supabase || {};
    if (!sb.url || !sb.anonKey || !window.fetch) return;
    try {
      fetch(`${sb.url.replace(/\/$/, '')}/functions/v1/meta-conversoes`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: sb.anonKey, Authorization: `Bearer ${sb.anonKey}` },
        body: JSON.stringify({ acao: 'lead', codigo: code })
      }).catch(() => {});
    } catch (e) {}
  }

  // Grava o lead no Supabase com a origem completa.
  // Se as colunas novas de rastreamento ainda não existirem no banco, grava sem elas
  // (a origem continua salva dentro de "answers._rastreamento").
  async function recordLead(info) {
    if (!supabaseClient) return;
    const t = getTrafficParameters();
    const first = (TrafficData && TrafficData.primeiro) || {};
    const rastreamento = {
      codigo: info.code,
      canal: info.canal || '',
      origem: t.origem || 'Direto',
      ultimo: t,
      primeiro: first.em === t.em ? 'igual ao último' : first
    };
    const base = {
      funnel_mode: info.mode,
      target_unit: info.unitName || '',
      customer_name: (info.customerName || '').slice(0, 80),
      customer_brand: info.brand || '',
      customer_interest: info.interest || '',
      answers: Object.assign({}, info.answers || {}, { _rastreamento: rastreamento }),
      utm_source: t.utm_source || '',
      utm_medium: t.utm_medium || '',
      utm_campaign: t.utm_campaign || '',
      status: 'novo'
    };
    const extra = {
      lead_code: info.code,
      origem: t.origem || 'Direto',
      utm_term: t.utm_term || '',
      utm_content: t.utm_content || '',
      gclid: t.gclid || t.gbraid || t.wbraid || '',
      fbclid: t.fbclid || '',
      landing_page: t.pagina || '',
      referrer: t.referrer || '',
      first_touch: first
    };
    const metaIds = getMetaBrowserIds();
    const metaExtra = {
      fbp: metaIds.fbp,
      fbc: metaIds.fbc,
      user_agent: (navigator.userAgent || '').slice(0, 400)
    };
    setPendingServerLead(info.code);
    try {
      const isColumnError = (e) => e && /column|schema cache|PGRST204/i.test(`${e.code} ${e.message}`);
      let { error } = await supabaseClient.from('leads').insert([Object.assign({}, base, extra, metaExtra)]);
      let withMeta = !error;
      if (isColumnError(error)) {
        ({ error } = await supabaseClient.from('leads').insert([Object.assign({}, base, extra)]));
      }
      if (isColumnError(error)) {
        ({ error } = await supabaseClient.from('leads').insert([base]));
      }
      if (error) throw error;
      clearPendingServerLead();
      if (withMeta) sendServerLead(info.code);
      console.log(`Lead ${info.code} gravado no Supabase.`);
    } catch (err) {
      console.warn("Aviso ao gravar lead no Supabase:", err);
    }
  }

  async function recordLeadToSupabase() {
    const isBuy = QuizState.mode === 'buy';
    const unitKey = QuizState.answers.unit || 'vilaEulalia';
    const unitData = AppConfig.units[unitKey] || AppConfig.units.vilaEulalia || AppConfig.units.santaLuzia;
    return recordLead({
      code: QuizState.leadCode,
      canal: 'quiz',
      mode: QuizState.mode,
      unitName: unitData.name || unitKey,
      customerName: QuizState.answers.customer_name || '',
      brand: isBuy ? (QuizState.answers.platform || '') : (QuizState.answers.device_brand || ''),
      // Texto legível, igual ao resumo enviado no WhatsApp (ex.: "iPhone 15 Pro • Seminovo 256 GB")
      interest: buildLeadSummary(unitData.name || unitKey).interest,
      answers: Object.assign({}, QuizState.answers, QuizState.product ? { produto_catalogo: QuizState.product } : {})
    });
  }

  // =========================================================
  // 3. EVENTOS DE RASTREAMENTO (PRO META ADS & GOOGLE ADS)
  // =========================================================
  function trackEvent(eventName, params = {}, eventId) {
    console.log(`[Tracking Event] ${eventName}:`, params);

    // Meta Pixel (fbq)
    if (typeof window.fbq === 'function') {
      try {
        if (eventId) window.fbq('track', eventName, params, { eventID: eventId });
        else window.fbq('track', eventName, params);
      } catch (err) {
        console.warn('Meta Pixel track error:', err);
      }
    }

    // Google gtag / GA4
    if (typeof window.gtag === 'function') {
      try {
        window.gtag('event', eventName, params);
      } catch (err) {
        console.warn('Google gtag track error:', err);
      }
    }
  }

  // Aceita o "send_to" completo (AW-123/abcXYZ) ou só o rótulo (abcXYZ)
  function googleAdsSendTo(value) {
    const v = (value || '').trim();
    if (!v) return '';
    if (v.includes('/')) return v;
    const t = AppConfig.tracking;
    const aw = (t.googleAdsId || '').trim() || (/^AW-/i.test(t.googleTagId || '') ? t.googleTagId.trim() : '');
    return aw ? `${aw}/${v}` : '';
  }

  // Conversão principal: o cliente clicou para falar no WhatsApp.
  // No Meta vira "Lead" (o evento que a campanha de leads otimiza) e também "Contact".
  // funil: 'compra' | 'conserto' | 'geral'
  function trackWhatsappConversion(funil, code, canal) {
    const params = { content_category: funil, canal: canal || '', codigo: code };
    trackEvent('Lead', params, code);
    trackEvent('Contact', params, code + '-c');
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', 'whatsapp_click', params); } catch (e) {}
      const t = AppConfig.tracking;
      const byFunnel = { compra: t.googleAdsConvCompra, conserto: t.googleAdsConvConserto };
      const sendTo = googleAdsSendTo(byFunnel[funil] || t.googleAdsConvWhatsapp);
      if (sendTo) {
        try { window.gtag('event', 'conversion', { send_to: sendTo, transaction_id: code }); } catch (e) {}
      }
    }
  }

  // Botões de WhatsApp fora do quiz (lojas, catálogo, barra fixa):
  // gera código, salva o lead com a origem, dispara a conversão e devolve o link da conversa.
  // O link abre na mesma janela: navegadores como o do Instagram podem bloquear janela nova.
  function trackedWhatsappUrl({ unitKey, text, funil, canal, interest }) {
    const unit = AppConfig.units[unitKey] || AppConfig.units.vilaEulalia || AppConfig.units.santaLuzia;
    const code = newLeadCode();
    const message = (text || 'Olá! Vim pelo site e gostaria de atendimento.') + formatTrackingFooter(code);
    recordLead({
      code,
      canal,
      mode: funil === 'conserto' ? 'repair' : funil === 'compra' ? 'buy' : 'whatsapp',
      unitName: unit.name,
      interest: interest || `WhatsApp direto (${canal})`,
      answers: { canal }
    });
    trackWhatsappConversion(funil, code, canal);
    return `https://wa.me/${unit.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  // Cada etapa do quiz vira um evento: mostra em que pergunta os clientes desistem.
  // Meta: evento personalizado "EtapaQuiz"; Google Analytics: evento "etapa_quiz".
  // Supabase: tabela "quiz_eventos" (aba "Métricas do Quiz" do painel).
  let lastQuizStepTracked = '';
  function trackQuizStep(stepId, stepNumber) {
    const key = `${QuizState.mode}:${stepId}`;
    if (key === lastQuizStepTracked) return;
    lastQuizStepTracked = key;
    const params = { funil: QuizState.mode === 'buy' ? 'compra' : 'conserto', etapa: stepId, numero: stepNumber };
    try { if (typeof window.fbq === 'function') window.fbq('trackCustom', 'EtapaQuiz', params); } catch (e) {}
    try { if (typeof window.gtag === 'function') window.gtag('event', 'etapa_quiz', params); } catch (e) {}
    recordQuizEvent('etapa', { etapa: stepId, numero: stepNumber });
  }

  // Grava um evento do funil no Supabase (uma vez por etapa a cada vez que o quiz é aberto).
  // Sem nome, telefone ou respostas. Se a tabela não existir, ignora em silêncio.
  function recordQuizEvent(tipo, extra = {}) {
    if (!supabaseClient || !QuizState.sessionId) return;
    const key = `${tipo}:${extra.etapa || ''}`;
    QuizState.sentEvents = QuizState.sentEvents || {};
    if (QuizState.sentEvents[key]) return;
    QuizState.sentEvents[key] = true;
    const t = getTrafficParameters();
    const row = {
      sessao: QuizState.sessionId,
      funil: QuizState.mode === 'buy' ? 'compra' : 'conserto',
      tipo,
      etapa: (extra.etapa || '').slice(0, 80) || null,
      numero: extra.numero || null,
      origem: (t.origem || 'Direto').slice(0, 80),
      utm_campaign: (t.utm_campaign || '').slice(0, 200),
      lead_code: extra.lead_code || null
    };
    try {
      supabaseClient.from('quiz_eventos').insert([row]).then(({ error }) => {
        if (error) console.warn('Aviso ao gravar etapa do quiz:', error.message);
      }, () => {});
    } catch (e) {}
  }

  // Inicializa scripts de terceiros se os IDs estiverem cadastrados
  function initTrackingScripts() {
    const t = AppConfig.tracking;
    if (t.metaPixelId && !window._metaPixelInjected) {
      window._metaPixelInjected = true;
      (function(f,b,e,v,n,t,s){
        if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)
      })(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', t.metaPixelId.trim());
      window.fbq('track', 'PageView');
    }

    // Google: aceita GA4 (G-...) e Google Ads (AW-...) juntos
    const googleIds = [t.googleTagId, t.googleAdsId].map(v => (v || '').trim()).filter(Boolean);
    window._googleConfigured = window._googleConfigured || {};
    const pending = googleIds.filter(id => !window._googleConfigured[id]);
    if (pending.length) {
      if (!window._googleTagInjected) {
        window._googleTagInjected = true;
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(pending[0])}`;
        document.head.appendChild(script);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag(){ window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
      }
      pending.forEach(id => {
        window._googleConfigured[id] = true;
        window.gtag('config', id);
      });
    }
  }


  // =========================================================
  // 1.1 BIBLIOTECA DE ÍCONES VETORIAIS SVG (ESTILO SF SYMBOLS / LUCIDE)
  // =========================================================
  const Icons = {
    apple: `<svg class="svg-icon fill-current" viewBox="0 0 24 24" width="20" height="20"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>`,
    android: `<svg class="svg-icon fill-current" viewBox="0 0 24 24" width="22" height="22"><path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-1.0002s.4482-.9993.9993-.9993c.551 0 .9992.4477.9992.9993.0001.5516-.4482 1.0002-.9992 1.0002m-11.046 0c-.5511 0-.9993-.4486-.9993-1.0002s.4482-.9993.9993-.9993c.551 0 .9992.4477.9992.9993 0 .5516-.4482 1.0002-.9992 1.0002m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.4116 13.8533 8.0833 12 8.0833s-3.5902.3283-5.1368.8664L4.8409 5.4467a.4161.4161 0 10-.7197.4155l1.9973 3.4592C2.6889 11.2721.3333 15.1437.3333 19.6667h23.3334c0-4.523-2.3556-8.3946-5.7867-10.3453"/></svg>`,
    smartphone: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="2" width="14" height="20" rx="3" ry="3"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    screenBroken: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="2" width="14" height="20" rx="3" ry="3"/><path d="M5 9l4 2-3 4 5 1-2 4 4-1"/></svg>`,
    batteryCharging: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><rect x="2" y="7" width="16" height="10" rx="2" ry="2"/><line x1="22" y1="11" x2="22" y2="13"/><polyline points="11 9 8 13 13 13 10 17"/></svg>`,
    microchip: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="15" x2="23" y2="15"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="15" x2="4" y2="15"/></svg>`,
    waterDroplet: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    plug: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 0 1-12 0V8z"/></svg>`,
    tools: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    tradein: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M7 16V4m0 0L3 8m4-4l4 4m6 4v12m0 0l4-4m-4 4l-4-4"/></svg>`,
    shieldCheck: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    box: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    creditCard: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
    mapPin: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    phone: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    clock: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    calendar: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    message: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    sparkles: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M12 2l2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4z"/><path d="M18 16l1.2 2.8L22 20l-2.8 1.2L18 24l-1.2-2.8L14 20l2.8-1.2z"/></svg>`,
    checkCircle: `<svg class="svg-icon" viewBox="0 0 24 24" width="44" height="44" style="stroke: #34C759; stroke-width: 2.2;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    clipboard: `<svg class="svg-icon" viewBox="0 0 24 24" width="20" height="20"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>`,
    lock: `<svg class="svg-icon" viewBox="0 0 24 24" width="28" height="28"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    settings: `<svg class="svg-icon" viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    whatsapp: `<svg class="svg-icon fill-current" viewBox="0 0 24 24" width="20" height="20"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.41a8.17 8.17 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.01-1.24-.74-.66-1.25-1.48-1.39-1.73-.14-.25-.01-.39.11-.51.11-.11.25-.29.38-.44.13-.14.17-.25.25-.42.08-.17.04-.32-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43l-.48-.01c-.17 0-.44.06-.67.32-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.29z"/></svg>`,
    user: `<svg class="svg-icon" viewBox="0 0 24 24" width="22" height="22"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    instagram: `<svg class="svg-icon" viewBox="0 0 24 24" width="20" height="20"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`
  };

  // =========================================================
  // 5. RENDERIZAÇÃO DO FUNIL DE QUALIFICAÇÃO / QUIZ
  // =========================================================
  function getFunnelSteps(mode = 'buy') {
    if (AppConfig.funnels && Array.isArray(AppConfig.funnels[mode]) && AppConfig.funnels[mode].length > 0) {
      return AppConfig.funnels[mode];
    }
    return mode === 'buy' ? DEFAULT_BUY_FUNNEL : DEFAULT_REPAIR_FUNNEL;
  }

  function getRouteLabel(targetId, steps) {
    if (!targetId || targetId === 'next') return 'Próxima Etapa';
    if (targetId === 'finish') return 'WhatsApp';
    const found = steps.find(s => s.id === targetId);
    if (found) return found.title.slice(0, 18) + '...';
    return targetId;
  }

  function getAnswerLabel(stepId, answerId) {
    if (!answerId) return 'Não informado';
    if (stepId === 'customer_name') return answerId;
    const steps = (AppConfig.funnels && AppConfig.funnels[QuizState.mode]) || (QuizState.mode === 'buy' ? DEFAULT_BUY_FUNNEL : DEFAULT_REPAIR_FUNNEL);
    const step = steps.find(s => s.id === stepId);
    if (step && step.options) {
      const opt = step.options.find(o => o.id === answerId);
      if (opt) return opt.label;
    }
    return answerId;
  }

  const QuizState = {
    active: false,
    mode: 'buy',
    currentStepId: null,
    history: [],
    answers: {}
  };

  function openQuiz(mode = 'buy', preset) {
    QuizState.active = true;
    QuizState.mode = mode;
    QuizState.history = [];
    QuizState.answers = {};
    QuizState.product = null;
    QuizState.leadCode = null;
    QuizState.leadRecorded = null;
    QuizState.sessionId = 'Q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    QuizState.sentEvents = {};
    lastQuizStepTracked = '';

    const steps = getFunnelSteps(mode);
    QuizState.currentStepId = steps.length > 0 ? steps[0].id : null;

    // Veio de um card do catálogo: marca e modelo já respondidos, pula direto para a condição
    if (mode === 'buy' && preset && preset.product) {
      const prod = preset.product;
      const info = BRAND_INFO[productBrand(prod)] || BRAND_INFO.outros;
      QuizState.product = prod.title;
      // Funil de compra: primeiro "iPhone ou Android", depois a marca do Android
      if (info.quizPlatform === 'apple') {
        QuizState.answers.platform = 'apple';
      } else {
        QuizState.answers.platform = 'android';
        QuizState.answers.android_brand = info.quizPlatform;
        if (!info.quizModelStep) QuizState.answers.android_brand__modelo = prod.title;
      }
      if (info.quizModelStep && prod.quizModel) {
        QuizState.answers[info.quizModelStep] = prod.quizModel;
        QuizState.answers[`${info.quizModelStep}__modelo`] = prod.title;
      }
      if (steps.some(s => s.id === 'condition_storage')) QuizState.currentStepId = 'condition_storage';
    }

    trackEvent('InitiateCheckout', { quiz_type: mode });

    const mobileDropdown = document.getElementById('mobileDropdown');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileDropdown) mobileDropdown.classList.remove('open');
    if (mobileMenuBtn) mobileMenuBtn.classList.remove('open');

    const overlay = document.getElementById('quizOverlay');
    if (overlay) {
      overlay.classList.add('active');
      renderQuizStep();
    }
  }

  function closeQuiz() {
    QuizState.active = false;
    const overlay = document.getElementById('quizOverlay');
    if (overlay) {
      overlay.classList.remove('active');
    }
  }

  function renderQuizStep() {
    const steps = getFunnelSteps(QuizState.mode);
    const bodyEl = document.getElementById('quizBody');
    const footerEl = document.getElementById('quizFooter');
    if (!bodyEl || !footerEl) return;

    if (!QuizState.currentStepId || QuizState.currentStepId === 'finish') {
      renderQuizSummary(bodyEl, footerEl);
      return;
    }

    const currentStepIndex = steps.findIndex(s => s.id === QuizState.currentStepId);
    if (currentStepIndex === -1) {
      renderQuizSummary(bodyEl, footerEl);
      return;
    }

    const currentStep = steps[currentStepIndex];
    const totalSteps = steps.length;
    const stepNumber = QuizState.history.length + 1;

    const progressFill = document.getElementById('quizProgressFill');
    const stepLabel = document.getElementById('quizStepLabel');
    // totalSteps conta os caminhos de todas as marcas; na última pergunta a barra já mostra quase cheia
    const isLastStep = currentStep.nextStep === 'finish';
    const pct = isLastStep ? 95 : Math.min(90, Math.round((stepNumber / (totalSteps + 1)) * 100));
    if (progressFill) progressFill.style.width = pct + '%';
    const flowTitle = QuizState.mode === 'buy' ? 'Configuração do Aparelho' : 'Diagnóstico de Reparo';
    if (stepLabel) stepLabel.textContent = `${flowTitle} • Etapa ${stepNumber}`;
    trackQuizStep(currentStep.id, stepNumber);

    const options = currentStep.options || [];
    const selectedValue = QuizState.answers[currentStep.id];

    if (currentStep.type === 'text_input' || currentStep.id === 'customer_name') {
      const isNameStep = currentStep.id === 'customer_name';
      const currentVal = QuizState.answers[currentStep.id] || '';
      let html = `
        <h3 class="quiz-question-title">${currentStep.title}</h3>
        <p class="quiz-question-subtitle">${currentStep.subtitle || ''}</p>
        <div style="margin: 28px auto 20px; max-width: 480px; text-align: left;">
          <label for="quizCustomerNameInput" style="display: block; font-size: 0.9rem; font-weight: 600; color: var(--ink); margin-bottom: 8px;">
            ${escapeHtml(currentStep.inputLabel || (isNameStep ? 'Seu primeiro nome ou nome completo:' : 'Sua resposta:'))}
          </label>
          <div style="position: relative;">
            <input 
              type="text" 
              id="quizCustomerNameInput" 
              class="admin-input" 
              placeholder="${escapeHtml(currentStep.placeholder || (isNameStep ? 'Ex: Lucas, Camila ou João Silva' : ''))}" 
              value="${currentVal.replace(/"/g, '&quot;')}"
              maxlength="60"
              style="width: 100%; font-size: 1.15rem; padding: 15px 18px; border-radius: 14px; border: 1.5px solid var(--border-color); background: var(--bg-card); color: var(--ink); box-shadow: 0 4px 14px rgba(0,0,0,0.05); transition: border-color 0.2s;"
              autocomplete="${isNameStep ? 'name' : 'off'}"
            />
          </div>
          ${isNameStep ? `<small style="display: flex; align-items: center; gap: 6px; color: var(--ink-muted); margin-top: 10px; font-size: 0.8rem;">
            ${Icons.shieldCheck} Usamos seu nome apenas para personalizar seu atendimento no WhatsApp.
          </small>` : ''}
        </div>
      `;
      bodyEl.innerHTML = html;

      footerEl.innerHTML = `
        ${QuizState.history.length > 0 ? `<button class="btn btn-outline" id="quizPrevBtn" style="min-height: 44px; padding: 0 20px;">← Voltar</button>` : `<div></div>`}
        <button class="btn btn-primary" id="quizNextBtn" style="min-height: 44px; padding: 0 24px;" ${currentVal.trim().length < 2 ? 'disabled' : ''}>
          Continuar →
        </button>
      `;

      const inputEl = document.getElementById('quizCustomerNameInput');
      const nextBtn = document.getElementById('quizNextBtn');
      const prevBtn = document.getElementById('quizPrevBtn');

      function advanceFromInput() {
        const val = inputEl ? inputEl.value.trim() : '';
        if (val.length < 2) return;
        QuizState.answers[currentStep.id] = val;
        QuizState.history.push(currentStep.id);
        const nextTarget = currentStep.nextStep || 'next';
        if (nextTarget === 'finish') {
          QuizState.currentStepId = 'finish';
        } else if (nextTarget && nextTarget !== 'next' && steps.some(s => s.id === nextTarget)) {
          QuizState.currentStepId = nextTarget;
        } else {
          const nextIdx = currentStepIndex + 1;
          QuizState.currentStepId = nextIdx < steps.length ? steps[nextIdx].id : 'finish';
        }
        renderQuizStep();
      }

      if (inputEl) {
        setTimeout(() => inputEl.focus(), 120);
        inputEl.addEventListener('input', (e) => {
          const val = e.target.value.trim();
          QuizState.answers[currentStep.id] = val;
          if (nextBtn) {
            if (val.length >= 2) {
              nextBtn.removeAttribute('disabled');
              nextBtn.style.opacity = '1';
              nextBtn.style.pointerEvents = 'auto';
            } else {
              nextBtn.setAttribute('disabled', 'disabled');
              nextBtn.style.opacity = '0.5';
              nextBtn.style.pointerEvents = 'none';
            }
          }
        });

        inputEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            advanceFromInput();
          }
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', advanceFromInput);
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (QuizState.history.length > 0) {
            QuizState.currentStepId = QuizState.history.pop();
            renderQuizStep();
          }
        });
      }

      return;
    }

    // Avança para a próxima etapa conforme o direcionamento da opção
    const goTo = (nextTarget) => {
      if (nextTarget === 'finish') {
        QuizState.currentStepId = 'finish';
      } else if (nextTarget && nextTarget !== 'next' && steps.some(s => s.id === nextTarget)) {
        QuizState.currentStepId = nextTarget;
      } else {
        const nextIdx = currentStepIndex + 1;
        QuizState.currentStepId = nextIdx < steps.length ? steps[nextIdx].id : 'finish';
      }
      renderQuizStep();
    };

    const exactKey = `${currentStep.id}__modelo`;
    const isExpandable = opt => opt && (opt.input || optionVariants(currentStep, opt).length > 0);
    const selectedOpt = options.find(o => o.id === selectedValue);
    const stepComplete = Boolean(selectedValue) && (!isExpandable(selectedOpt) || Boolean(QuizState.answers[exactKey]));
    const expandedId = selectedOpt && isExpandable(selectedOpt) ? selectedOpt.id : null;

    let html = `
      ${QuizState.mode === 'buy' && QuizState.product ? `<p class="quiz-chosen-model">${Icons.smartphone}<span>Modelo escolhido: <strong>${escapeHtml(QuizState.product)}</strong></span></p>` : ''}
      <h3 class="quiz-question-title">${currentStep.title}</h3>
      <p class="quiz-question-subtitle">${currentStep.subtitle || ''}</p>
      ${currentStep.hint ? `<p class="quiz-hint">${Icons.message}<span>${escapeHtml(currentStep.hint)}</span></p>` : ''}
      <div class="quiz-options-grid">
    `;

    options.forEach(opt => {
      const isSelected = selectedValue === opt.id && (!isExpandable(opt) || Boolean(QuizState.answers[exactKey]));
      const iconSvg = Icons[opt.icon] || Icons.smartphone;
      const variants = optionVariants(currentStep, opt);
      const expandable = isExpandable(opt);
      const chosenExact = selectedValue === opt.id ? QuizState.answers[exactKey] : '';

      let panel = '';
      if (variants.length) {
        panel = `
          <div class="quiz-variant-panel${variants.some(v => typeof v !== 'string') ? ' quiz-variant-list' : ''}" role="group" aria-label="${escapeHtml(opt.label)}">
            ${variants.map(v => {
              const label = typeof v === 'string' ? v : v.label;
              const value = typeof v === 'string' ? v : (v.value || v.label);
              return `<button type="button" class="quiz-variant-chip${chosenExact === value ? ' active' : ''}" data-variant="${escapeHtml(value)}">${escapeHtml(label)}</button>`;
            }).join('')}
          </div>`;
      } else if (opt.input) {
        panel = `
          <div class="quiz-variant-panel quiz-variant-input">
            <input type="text" class="admin-input quiz-exact-input" maxlength="60" placeholder="${escapeHtml(opt.inputPlaceholder || 'Digite o modelo')}" value="${escapeHtml(chosenExact || '')}" aria-label="Modelo do aparelho">
            <button type="button" class="btn btn-primary quiz-exact-confirm">Continuar</button>
          </div>`;
      }

      html += `
        <div class="quiz-option-card ${isSelected ? 'selected' : ''} ${expandable ? 'expandable' : ''} ${expandedId === opt.id ? 'expanded' : ''}" data-opt-id="${opt.id}" data-opt-next="${opt.nextStep || 'next'}" ${expandable ? `aria-expanded="${expandedId === opt.id}"` : ''} tabindex="0" role="button">
          <div class="quiz-option-left">
            <span class="quiz-opt-icon">${iconSvg}</span>
            <div class="quiz-opt-text">
              <strong>${opt.label}</strong>
              <span>${chosenExact ? `Selecionado: <b>${escapeHtml(chosenExact)}</b>` : (opt.sub || '')}</span>
            </div>
          </div>
          ${expandable ? `<span class="quiz-expand-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><polyline points="6 9 12 15 18 9"/></svg></span>` : '<div class="quiz-radio-circle"></div>'}
          ${panel}
        </div>
      `;
    });

    html += `</div>`;
    bodyEl.innerHTML = html;

    const chooseExact = (card, value) => {
      const val = (value || '').trim();
      if (val.length < 2) return;
      QuizState.answers[currentStep.id] = card.getAttribute('data-opt-id');
      QuizState.answers[exactKey] = val;
      card.querySelectorAll('.quiz-variant-chip').forEach(c => c.classList.toggle('active', c.getAttribute('data-variant') === val));
      card.classList.add('selected');
      QuizState.history.push(currentStep.id);
      setTimeout(() => goTo(card.getAttribute('data-opt-next') || 'next'), 220);
    };

    bodyEl.querySelectorAll('.quiz-option-card').forEach(card => {
      const activate = () => {
        if (card.classList.contains('expandable')) {
          // Abre a lista de modelos exatos desta opção (e fecha as outras)
          const willOpen = !card.classList.contains('expanded');
          bodyEl.querySelectorAll('.quiz-option-card.expanded').forEach(c => {
            c.classList.remove('expanded');
            c.setAttribute('aria-expanded', 'false');
          });
          if (willOpen) {
            card.classList.add('expanded');
            card.setAttribute('aria-expanded', 'true');
            const field = card.querySelector('.quiz-exact-input');
            if (field) setTimeout(() => field.focus(), 60);
            setTimeout(() => card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
          }
          return;
        }
        const optId = card.getAttribute('data-opt-id');
        const nextTarget = card.getAttribute('data-opt-next') || 'next';
        QuizState.answers[currentStep.id] = optId;
        delete QuizState.answers[exactKey];
        QuizState.history.push(currentStep.id);
        setTimeout(() => goTo(nextTarget), 180);
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
          e.preventDefault();
          activate();
        }
      });

      const panel = card.querySelector('.quiz-variant-panel');
      if (panel) panel.addEventListener('click', e => e.stopPropagation());

      card.querySelectorAll('.quiz-variant-chip').forEach(chip => {
        chip.addEventListener('click', () => chooseExact(card, chip.getAttribute('data-variant')));
      });

      const field = card.querySelector('.quiz-exact-input');
      const confirmBtn = card.querySelector('.quiz-exact-confirm');
      if (field) {
        field.addEventListener('keydown', (e) => {
          e.stopPropagation();
          if (e.key === 'Enter') {
            e.preventDefault();
            chooseExact(card, field.value);
          }
        });
      }
      if (confirmBtn && field) confirmBtn.addEventListener('click', () => chooseExact(card, field.value));
    });

    footerEl.innerHTML = `
      ${QuizState.history.length > 0 ? `<button class="btn btn-outline" id="quizPrevBtn" style="min-height: 44px; padding: 0 20px;">← Voltar</button>` : `<div></div>`}
      <button class="btn btn-primary" id="quizNextBtn" style="min-height: 44px; padding: 0 24px;" ${!stepComplete ? 'disabled' : ''}>
        Avançar →
      </button>
    `;

    const prevBtn = document.getElementById('quizPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (QuizState.history.length > 0) {
          QuizState.currentStepId = QuizState.history.pop();
          renderQuizStep();
        }
      });
    }

    const nextBtn = document.getElementById('quizNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const opt = options.find(o => o.id === QuizState.answers[currentStep.id]);
        QuizState.history.push(currentStep.id);
        goTo((opt && opt.nextStep) || 'next');
      });
    }
  }

  // Modelos exatos de uma opção; se o funil salvo não tiver, usa os do funil padrão
  function optionVariants(step, opt) {
    if (!opt) return [];
    if (Array.isArray(opt.variants) && opt.variants.length) return opt.variants;
    const defaults = DEFAULT_REPAIR_FUNNEL.concat(DEFAULT_BUY_FUNNEL);
    const dStep = defaults.find(d => d.id === step.id);
    const dOpt = dStep && (dStep.options || []).find(o => o.id === opt.id);
    return (dOpt && Array.isArray(dOpt.variants)) ? dOpt.variants : [];
  }

  // Respostas em versão curta para a mensagem do WhatsApp (o atendente entende num relance)
  const SHORT_ANSWERS = {
    'motorola_outro': 'Motorola ou outro modelo',
    'seminovo': 'Seminovo', 'novo-ou-seminovo': 'Novo ou seminovo', 'android': 'Android',
    'semi-128': 'Seminovo 128 GB', 'semi-256': 'Seminovo 256 GB', 'semi-512': 'Seminovo 512 GB ou mais', 'novo-lacrado': 'Novo lacrado',
    'estado-impecavel': 'impecável', 'estado-marcas-leves': 'marcas leves de uso', 'estado-tela-trincada': 'tela trincada ou bateria fraca', 'estado-defeito': 'com defeito / não liga',
    'pagto-pix': 'Pix à vista', 'pagto-cartao': 'Cartão parcelado', 'pagto-misto': 'Entrada + cartão', 'pagto-duvidas': 'Quer simular parcelas',
    'ip-nao-sei': 'iPhone (quer ajuda para escolher o modelo)',
    'urgencia-hoje': 'Hoje (quer retirar na loja)', 'urgencia-esta-semana': 'Esta semana', 'urgencia-pesquisando': 'Só pesquisando',
    'tela': 'Tela quebrada / sem imagem', 'bateria': 'Bateria fraca / desliga sozinho', 'agua': 'Molhou / caiu na água', 'placa': 'Não liga (placa)', 'conector_camera': 'Não carrega / câmera / áudio', 'outro_defeito': 'Outro problema',
    'vidro-apenas': 'Só o vidro trincado (imagem e toque ok)', 'sem-imagem-touch': 'Tela preta, listras ou toque falhando', 'desliga-sozinho': 'Desliga sozinho / só funciona no carregador', 'totalmente-apagado': 'Totalmente apagado', 'apenas-periferico': 'Liga normal, só a peça citada falha',
    'hist-original': 'Nunca foi aberto', 'hist-tela-bateria': 'Já trocou tela ou bateria', 'hist-outra-loja': 'Já mexeram em outra assistência', 'hist-nao-sei': 'Não sabe (comprou usado)',
    'urgente-hoje': 'Hoje (Reparo Express)', 'esta-semana': 'Esta semana', 'orcamento': 'Só quer orçamento',
    'rep-sam-nao-sei': 'Samsung — modelo a identificar na loja', 'rep-xiao-nao-sei': 'Xiaomi — modelo a identificar na loja', 'rep-moto-nao-sei': 'Motorola — modelo a identificar na loja', 'rep-realme-nao-sei': 'Realme — modelo a identificar na loja'
  };

  function shortAnswer(stepId) {
    const id = QuizState.answers[stepId];
    if (!id) return '';
    return SHORT_ANSWERS[id] || getAnswerLabel(stepId, id);
  }

  function firstAnswer(stepIds) {
    for (const id of stepIds) {
      if (QuizState.answers[id]) return shortAnswer(id);
    }
    return '';
  }

  // Monta o resumo do lead: linhas para a tela final e a mensagem do WhatsApp.
  // A 1ª linha da mensagem já diz o que o cliente quer; o bloco abaixo traz os detalhes.
  function buildLeadSummary(unitDisplayName) {
    const a = QuizState.answers;
    const name = (a.customer_name || '').trim() || 'Cliente';
    const isBuy = QuizState.mode === 'buy';
    const rows = [];
    const lines = [];

    if (isBuy) {
      const buyModelSteps = ['apple_models', 'samsung_models', 'xiaomi_models'];
      const exactBuy = buyModelSteps.find(id => a[id] && a[`${id}__modelo`]);
      let model = QuizState.product || (exactBuy ? a[`${exactBuy}__modelo`] : firstAnswer(buyModelSteps));
      if (!model) model = a.android_brand__modelo || (a.android_brand ? shortAnswer('android_brand') : '') || (a.platform ? shortAnswer('platform') : '') || 'um aparelho (a definir)';
      const cond = shortAnswer('condition_storage');
      const color = a.color_pref ? (a.color_pref__modelo || 'Sem preferência') : '';
      const wantsTrade = a.tradein === 'sim-troca';
      let trade = 'Não';
      if (wantsTrade) {
        const tSteps = ['tradein_apple_models', 'tradein_samsung_models', 'tradein_xiaomi_models'];
        const tExact = tSteps.find(id => a[id] && a[`${id}__modelo`]);
        const tModel = a.tradein__modelo || (tExact ? a[`${tExact}__modelo`] : firstAnswer(tSteps)) || shortAnswer('tradein_device') || 'aparelho usado';
        const tCond = shortAnswer('tradein_condition');
        trade = tCond ? `${tModel} (${tCond})` : tModel;
      }
      const payment = shortAnswer('payment_method');
      const when = shortAnswer('buy_urgency');

      rows.push(['Quer comprar', cond ? `${model} • ${cond}` : model]);
      if (color) rows.push(['Cor', color]);
      rows.push(['Usado na troca', trade]);
      if (payment) rows.push(['Pagamento', payment]);
      if (when) rows.push(['Quando', when]);
      rows.push(['Loja', unitDisplayName]);

      const colorText = color && color !== 'Sem preferência' ? `, cor *${color}*` : (color ? ', sem preferência de cor' : '');
      lines.push(`Olá! Sou *${name}* e quero comprar: *${model}*${cond ? ` (${cond})` : ''}${colorText}.`);
      if (wantsTrade) lines.push(`Quero dar meu *${trade}* na troca.`);
      lines.push('');
      lines.push('🛒 *RESUMO (pedido pelo site)*');
      lines.push(`👤 *CLIENTE:* ${name}`);
      lines.push(`• *Aparelho:* ${model}`);
      if (cond) lines.push(`• *Condição:* ${cond}`);
      if (color) lines.push(`• *Cor:* ${color}`);
      lines.push(`• *Troca:* ${trade}`);
      if (payment) lines.push(`• *Pagamento:* ${payment}`);
      if (when) lines.push(`• *Quando:* ${when}`);
      lines.push(`• *Loja:* ${unitDisplayName}`);
    } else {
      const modelSteps = ['repair_apple_models', 'repair_samsung_models', 'repair_xiaomi_models', 'repair_motorola_models', 'repair_realme_models'];
      const exactStep = modelSteps.find(id => a[id] && a[`${id}__modelo`]);
      let model = exactStep ? a[`${exactStep}__modelo`] : (a.repair_other_model || firstAnswer(modelSteps));
      if (!model) model = a.device_brand === 'outro' ? 'outra marca / iPad / tablet' : (shortAnswer('device_brand') || 'aparelho');
      const issue = shortAnswer('issue_type');
      const status = shortAnswer('device_condition_status');
      const history = shortAnswer('repair_history');
      const when = shortAnswer('urgency');

      rows.push(['Aparelho', model]);
      if (issue) rows.push(['Problema', issue]);
      if (status) rows.push(['Situação', status]);
      if (history) rows.push(['Histórico', history]);
      if (when) rows.push(['Urgência', when]);
      rows.push(['Loja', unitDisplayName]);

      lines.push(`Olá! Sou *${name}* e preciso consertar meu *${model}*${issue ? `: *${issue.toLowerCase()}*` : ''}.`);
      lines.push('');
      lines.push('🔧 *RESUMO (diagnóstico pelo site)*');
      lines.push(`👤 *CLIENTE:* ${name}`);
      lines.push(`• *Aparelho:* ${model}`);
      if (issue) lines.push(`• *Problema:* ${issue}`);
      if (status) lines.push(`• *Situação:* ${status}`);
      if (history) lines.push(`• *Histórico:* ${history}`);
      if (when) lines.push(`• *Urgência:* ${when}`);
      lines.push(`• *Loja:* ${unitDisplayName}`);
    }

    rows.unshift(['Nome', name]);
    return {
      rows,
      interest: rows[1] ? rows[1][1] : '',
      message: lines.join('\n') + formatTrackingFooter(QuizState.leadCode || newLeadCode())
    };
  }

  function renderQuizSummary(bodyEl, footerEl) {
    // Um código por preenchimento do quiz (voltar e revisar mantém o mesmo código)
    if (!QuizState.leadCode) QuizState.leadCode = newLeadCode();
    const leadFunnel = QuizState.mode === 'buy' ? 'compra' : 'conserto';
    if (QuizState.leadRecorded !== QuizState.leadCode) {
      QuizState.leadRecorded = QuizState.leadCode;
      // Quiz respondido (ainda não clicou no WhatsApp): evento personalizado
      try { if (typeof window.fbq === 'function') window.fbq('trackCustom', 'QuizConcluido', { content_category: leadFunnel }); } catch (e) {}
      try { if (typeof window.gtag === 'function') window.gtag('event', 'quiz_concluido', { funil: leadFunnel }); } catch (e) {}
      recordLeadToSupabase();
    }
    recordQuizEvent('concluido', { lead_code: QuizState.leadCode });

    const unitKey = QuizState.answers.unit || 'vilaEulalia';
    const unitData = AppConfig.units[unitKey] || AppConfig.units.vilaEulalia || AppConfig.units.santaLuzia;

    const isPrimaryUnit = unitKey === 'vilaEulalia';
    const unitDisplayName = `Unidade ${unitData.name}${isPrimaryUnit ? ' (Loja Principal)' : ''}`;

    const lead = buildLeadSummary(unitDisplayName);

    let summaryRows = lead.rows
      .map(([label, val]) => `<div class="quiz-summary-row"><span class="label">${escapeHtml(label)}:</span><span class="val">${escapeHtml(val)}</span></div>`)
      .join('');

    const messageText = lead.message;

    const firstName = ((QuizState.answers.customer_name || '').trim().split(/\s+/)[0]) || '';
    bodyEl.innerHTML = `
      <div class="quiz-done-head">
        <span class="quiz-done-icon">${Icons.checkCircle}</span>
        <div>
          <h3 class="quiz-question-title">Tudo pronto${firstName ? `, ${escapeHtml(firstName)}` : ''}!</h3>
          <p class="quiz-question-subtitle">Confira o resumo e envie para a <strong>Unidade ${escapeHtml(unitData.name)}</strong> no WhatsApp.</p>
        </div>
      </div>

      <div class="quiz-summary-card">
        <h4>${Icons.clipboard} Seu pedido</h4>
        <div class="quiz-summary-list">
          ${summaryRows}
        </div>
      </div>

      ${(() => {
        // Preço "a partir de" dos serviços de iPhone com valor divulgado
        const prices = { tela: ['Tela', 'R$ 150'], bateria: ['Bateria', 'R$ 120'] };
        const price = QuizState.mode === 'repair' && QuizState.answers.device_brand === 'apple' && prices[QuizState.answers.issue_type];
        return price
          ? `<p class="quiz-done-note">${Icons.tag || Icons.sparkles}<span>${price[0]} de iPhone a partir de <strong>${price[1]}</strong>. O valor exato do seu modelo vem no orçamento.</span></p>`
          : '';
      })()}
      <p class="quiz-done-note">${Icons.whatsapp}<span>O botão abaixo abre o WhatsApp da loja com essa mensagem pronta. É só enviar.</span></p>
    `;

    footerEl.innerHTML = `
      <button class="btn btn-outline" id="quizPrevBtn" style="min-height: 48px; padding: 0 20px;">← Revisar</button>
      <a class="btn btn-whatsapp" id="quizFinishWhatsappBtn" href="https://wa.me/${unitData.whatsapp}?text=${encodeURIComponent(messageText)}" style="flex: 1; min-height: 48px; font-size: 1rem;">
        Enviar no WhatsApp
      </a>
    `;

    const prevBtn = document.getElementById('quizPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (QuizState.history.length > 0) {
          QuizState.currentStepId = QuizState.history.pop();
        } else {
          const steps = getFunnelSteps(QuizState.mode);
          QuizState.currentStepId = steps.length > 0 ? steps[steps.length - 1].id : null;
        }
        renderQuizStep();
      });
    }

    const waBtn = document.getElementById('quizFinishWhatsappBtn');
    if (waBtn) {
      waBtn.addEventListener('click', () => {
        trackWhatsappConversion(leadFunnel, QuizState.leadCode, 'quiz');
        recordQuizEvent('whatsapp', { lead_code: QuizState.leadCode });
        setTimeout(() => closeQuiz(), 600);
      });
    }
  }


  // =========================================================
  // 7. CATÁLOGO & FILTROS DA VITRINE
  // =========================================================
  const BRAND_INFO = {
    apple: { name: 'iPhone', icon: 'apple', quizPlatform: 'apple', quizModelStep: 'apple_models' },
    samsung: { name: 'Samsung Galaxy', icon: 'android', quizPlatform: 'samsung', quizModelStep: 'samsung_models' },
    xiaomi: { name: 'Xiaomi', icon: 'android', quizPlatform: 'xiaomi', quizModelStep: 'xiaomi_models' },
    realme: { name: 'Realme', icon: 'android', quizPlatform: 'motorola_outro', quizModelStep: null },
    motorola: { name: 'Motorola', icon: 'smartphone', quizPlatform: 'motorola_outro', quizModelStep: null },
    outros: { name: 'Outros modelos', icon: 'smartphone', quizPlatform: 'motorola_outro', quizModelStep: null }
  };
  const BRAND_ORDER = ['apple', 'xiaomi', 'realme', 'samsung', 'motorola', 'outros'];
  const CONDITION_LABEL = { novo: 'Novo lacrado', seminovo: 'Seminovo' };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function productBrand(prod) {
    return BRAND_INFO[prod.brand] ? prod.brand : detectBrand(prod.title, prod.category);
  }

  function productConditions(prod) {
    if (Array.isArray(prod.conditions) && prod.conditions.length) return prod.conditions;
    if (prod.category === 'seminovos' || /seminovo/i.test(prod.badge || '')) return ['seminovo'];
    return ['novo'];
  }

  // Banners genéricos da loja não são foto de aparelho: nesses casos mostramos o ícone da marca
  function productPhoto(prod) {
    const img = (prod.img || '').trim();
    if (!img || /apple-showcase|hero-banner|tradein-banner/.test(img)) return '';
    return img;
  }

  // Variantes da família (ex.: 15, 15 Pro, 15 Pro Max). Aparelho sem variantes vira uma variante única.
  function productVariants(prod) {
    if (Array.isArray(prod.variants) && prod.variants.length) return prod.variants;
    const highlights = Array.isArray(prod.highlights) && prod.highlights.length
      ? prod.highlights
      : Object.entries(prod.specs || {}).filter(([k]) => k !== 'garantia').map(([, v]) => v);
    return [{ name: prod.title, quizModel: prod.quizModel, highlights }];
  }

  // Nome curto da variante para a linha fechada: "iPhone 15 Pro Max" → "15 Pro Max", "POCO C85" → "C85"
  function variantShortName(prod, variant) {
    const name = variant.name || '';
    const short = name.replace(/^(iPhone|Galaxy|Redmi Note|Redmi|POCO|Xiaomi|Realme|Moto|Motorola)\s+/i, '');
    return short || name;
  }

  // Nome curto na tela ("15 Pro Max") com o prefixo escondido ("iPhone "): o texto completo
  // continua legível para leitores de tela e para robôs de busca/IA.
  function variantLabelHtml(prod, variant) {
    const name = variant.name || '';
    const short = variantShortName(prod, variant);
    const prefix = name.endsWith(short) ? name.slice(0, name.length - short.length) : '';
    return (prefix ? `<span class="sr-only">${escapeHtml(prefix)}</span>` : '') + escapeHtml(short);
  }

  function renderHighlights(list) {
    return (list || []).slice(0, 3).map(h => `<li>${escapeHtml(h)}</li>`).join('');
  }

  function renderModelRow(prod) {
    const brand = productBrand(prod);
    const info = BRAND_INFO[brand];
    const photo = productPhoto(prod);
    const conditions = productConditions(prod);
    const variants = productVariants(prod);
    const garantia = prod.specs && prod.specs.garantia;
    const idx = AppConfig.products.indexOf(prod);
    const rowId = `model_${idx}`;

    return `
      <details class="model-row brand-${brand}" data-prod-idx="${idx}">
        <summary class="model-row-summary">
          <span class="model-thumb ${photo ? 'has-photo' : ''}" aria-hidden="true">
            ${photo ? `<img src="${escapeHtml(photo)}" alt="" loading="lazy">` : Icons[info.icon]}
          </span>
          <span class="model-row-text">
            <span class="model-row-title">${escapeHtml(prod.title)}</span>
            <span class="model-row-variants">${variants.length > 1 ? variants.map(v => variantLabelHtml(prod, v)).join(' • ') : escapeHtml(prod.kicker || '')}</span>
            <span class="model-conditions">
              ${conditions.map(c => `<span class="model-chip chip-${c}">${CONDITION_LABEL[c] || escapeHtml(c)}</span>`).join('')}
            </span>
          </span>
          <span class="model-row-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><polyline points="6 9 12 15 18 9"/></svg></span>
        </summary>

        <div class="model-row-body">
          ${prod.badge || prod.desc ? `<p class="model-row-desc">${prod.badge ? `<em>${escapeHtml(prod.badge)}</em>` : ''}${escapeHtml(prod.desc || '')}</p>` : ''}
          ${variants.length > 1 ? `
            <div class="variant-picker" role="radiogroup" aria-label="Escolha a versão do ${escapeHtml(prod.title)}">
              ${variants.map((v, vIdx) => `
                <button type="button" class="variant-option${vIdx === 0 ? ' active' : ''}" role="radio" aria-checked="${vIdx === 0}" data-variant-idx="${vIdx}">
                  ${variantLabelHtml(prod, v)}
                </button>
              `).join('')}
            </div>
          ` : ''}
          <ul class="model-highlights" id="${rowId}_highlights">${renderHighlights(variants[0].highlights)}</ul>
          ${garantia ? `<p class="model-warranty">${Icons.shieldCheck}<span>Garantia: ${escapeHtml(garantia)}</span></p>` : ''}
          <div class="model-actions">
            <button type="button" class="btn btn-primary btn-product-quiz">Tenho interesse</button>
            <button type="button" class="btn btn-outline btn-product-direct-wa" aria-label="Perguntar no WhatsApp">
              ${Icons.whatsapp}<span>WhatsApp</span>
            </button>
          </div>
        </div>
      </details>
    `;
  }

  function renderCatalog(filter = 'all') {
    const grid = document.getElementById('vitrineGrid');
    if (!grid) return;

    const filtered = AppConfig.products.filter(p => {
      if (filter === 'all') return true;
      if (filter === 'seminovos') return productConditions(p).includes('seminovo');
      if (filter === 'android') return productBrand(p) !== 'apple';
      return productBrand(p) === filter;
    });

    if (!filtered.length) {
      grid.innerHTML = `<p class="catalog-empty">Nenhum aparelho nesta categoria no momento. Fale com a loja no WhatsApp para consultar o estoque.</p>`;
      return;
    }

    // Agrupa por marca, na ordem iPhone → Samsung → Xiaomi → Motorola → outros
    const groups = BRAND_ORDER
      .map(brand => ({ brand, items: filtered.filter(p => productBrand(p) === brand) }))
      .filter(g => g.items.length);

    grid.innerHTML = groups.map(g => `
      <section class="catalog-group" aria-label="${escapeHtml(BRAND_INFO[g.brand].name)}">
        <h3 class="catalog-group-title">
          ${escapeHtml(BRAND_INFO[g.brand].name)}
          <span>${(() => { const n = g.items.reduce((t, p) => t + productVariants(p).length, 0); return `${n} ${n === 1 ? 'versão' : 'versões'}`; })()}</span>
        </h3>
        <div class="catalog-group-list">
          ${g.items.map(renderModelRow).join('')}
        </div>
      </section>
    `).join('');

    const selectedVariant = row => {
      const prod = AppConfig.products[parseInt(row.getAttribute('data-prod-idx'), 10)];
      if (!prod) return null;
      const variants = productVariants(prod);
      const active = row.querySelector('.variant-option.active');
      const vIdx = active ? parseInt(active.getAttribute('data-variant-idx'), 10) : 0;
      return { prod, variant: variants[vIdx] || variants[0] };
    };

    grid.querySelectorAll('.model-row').forEach(row => {
      // Só uma linha aberta por vez: a lista continua curta enquanto a pessoa rola
      row.addEventListener('toggle', () => {
        if (!row.open) return;
        grid.querySelectorAll('.model-row[open]').forEach(other => {
          if (other !== row) other.open = false;
        });
      });

      row.querySelectorAll('.variant-option').forEach(btn => {
        btn.addEventListener('click', () => {
          row.querySelectorAll('.variant-option').forEach(b => {
            b.classList.toggle('active', b === btn);
            b.setAttribute('aria-checked', String(b === btn));
          });
          const sel = selectedVariant(row);
          const list = row.querySelector('.model-highlights');
          if (sel && list) list.innerHTML = renderHighlights(sel.variant.highlights);
        });
      });

      const quizBtn = row.querySelector('.btn-product-quiz');
      if (quizBtn) {
        quizBtn.addEventListener('click', () => {
          const sel = selectedVariant(row);
          if (!sel) return openQuiz('buy');
          openQuiz('buy', { product: Object.assign({}, sel.prod, { title: sel.variant.name, quizModel: sel.variant.quizModel || sel.prod.quizModel }) });
        });
      }

      const waBtn = row.querySelector('.btn-product-direct-wa');
      if (waBtn) {
        waBtn.addEventListener('click', () => {
          const sel = selectedVariant(row);
          const title = sel ? sel.variant.name : 'um aparelho';
          window.location.href = trackedWhatsappUrl({
            unitKey: 'vilaEulalia',
            text: `Olá! Tenho interesse no *${title}* que vi no site. Pode me passar preço e disponibilidade?`,
            funil: 'compra',
            canal: 'catalogo',
            interest: title
          });
        });
      }
    });
  }

  // =========================================================
  // GALERIA DE PRINTS DE FEEDBACK & LIGHTBOX MODAL
  // =========================================================
  function renderFeedbacksGallery() {
    const grid = document.getElementById('feedbackPrintsGrid');
    if (!grid) return;
    const items = AppConfig.feedbacks || [];
    if (!items.length) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #FFF; border-radius: 16px; border: 1px dashed var(--line);">
          <p style="color: var(--ink-muted); margin-bottom: 12px; font-size: 0.95rem;">Nenhum print de feedback adicionado ainda.</p>
          <button class="btn btn-outline" id="btn_open_admin_fbs" style="font-size: 0.85rem;">
            + Adicionar Prints no Painel Admin
          </button>
        </div>
      `;
      const openBtn = document.getElementById('btn_open_admin_fbs');
      if (openBtn) {
        openBtn.addEventListener('click', () => {
          openAdminModal();
          renderAdminTab('feedbacks');
        });
      }
      return;
    }

    grid.innerHTML = items.map((fb, idx) => `
      <div class="feedback-print-card" data-fb-idx="${idx}">
        <div class="feedback-print-thumb-wrap">
          <img src="${fb.img}" alt="${fb.caption || 'Feedback de cliente Restaura Phone'}" loading="lazy" />
          <span class="feedback-zoom-badge">🔍 Ampliar</span>
        </div>
        <div class="feedback-print-caption">
          ${fb.caption || 'Cliente satisfeito Restaura Phone Petrolina'}
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('.feedback-print-card').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-fb-idx'), 10);
        const item = items[idx];
        if (item) openFeedbackLightbox(item.img, item.caption);
      });
    });
  }

  function openFeedbackLightbox(imgSrc, caption) {
    const overlay = document.getElementById('feedbackLightbox');
    const img = document.getElementById('feedbackLightboxImg');
    const cap = document.getElementById('feedbackLightboxCaption');
    if (!overlay || !img) return;
    img.src = imgSrc;
    if (cap) cap.textContent = caption || '';
    overlay.classList.add('active');
  }

  function closeFeedbackLightbox() {
    const overlay = document.getElementById('feedbackLightbox');
    if (overlay) overlay.classList.remove('active');
  }

  function setupLightboxEvents() {
    const overlay = document.getElementById('feedbackLightbox');
    const closeBtn = document.getElementById('feedbackLightboxClose');
    if (closeBtn) closeBtn.addEventListener('click', closeFeedbackLightbox);
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeFeedbackLightbox();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeFeedbackLightbox();
    });
  }

  // =========================================================
  // 8. PAINEL DE CONTROLE ADMINISTRATIVO (EDITÁVEL)
  // =========================================================
  let isAdminAuthenticated = false;

  // Segurança do painel:
  //  • sai sozinho depois de 15 min sem mexer no site, e no máximo 8 h depois de entrar;
  //  • depois de 5 senhas erradas, o login fica travado por 10 min neste aparelho;
  //  • só abre para e-mails da tabela admin_emails (confere no banco ao entrar).
  const ADMIN_INATIVIDADE_MS = 15 * 60 * 1000;
  const ADMIN_SESSAO_MAX_MS = 8 * 60 * 60 * 1000;
  const ADMIN_MAX_TENTATIVAS = 5;
  const ADMIN_BLOQUEIO_MS = 10 * 60 * 1000;
  const ADMIN_LOGIN_EM_KEY = 'restaura_admin_login_em';
  const ADMIN_TENTATIVAS_KEY = 'restaura_admin_tentativas';
  let adminUltimaAtividade = Date.now();
  let adminVigia = null;

  function adminLoginEm() {
    try { return Number(sessionStorage.getItem(ADMIN_LOGIN_EM_KEY)) || 0; } catch (e) { return 0; }
  }

  function adminSessaoDentroDoPrazo() {
    const em = adminLoginEm();
    return em > 0 && Date.now() - em < ADMIN_SESSAO_MAX_MS;
  }

  function adminTentativas() {
    try {
      const t = JSON.parse(localStorage.getItem(ADMIN_TENTATIVAS_KEY) || '{}');
      if (t.ate && Date.now() > t.ate) return { n: 0, ate: 0 };
      return { n: Number(t.n) || 0, ate: Number(t.ate) || 0 };
    } catch (e) { return { n: 0, ate: 0 }; }
  }

  function registrarFalhaLogin() {
    const t = adminTentativas();
    t.n += 1;
    if (t.n >= ADMIN_MAX_TENTATIVAS) t.ate = Date.now() + ADMIN_BLOQUEIO_MS;
    try { localStorage.setItem(ADMIN_TENTATIVAS_KEY, JSON.stringify(t)); } catch (e) {}
    return t;
  }

  function minutosDeBloqueio() {
    const t = adminTentativas();
    return t.ate ? Math.max(1, Math.ceil((t.ate - Date.now()) / 60000)) : 0;
  }

  // Confere no banco se o usuário logado está em admin_emails (função is_admin do seguranca.sql).
  async function usuarioEhAdmin() {
    try {
      const { data, error } = await supabaseClient.rpc('is_admin');
      if (error) return true; // sem a função no banco: as regras do banco continuam barrando quem não é admin
      return data === true;
    } catch (e) { return true; }
  }

  function marcarAtividadeAdmin() { adminUltimaAtividade = Date.now(); }

  function iniciarVigiaAdmin() {
    marcarAtividadeAdmin();
    if (adminVigia) return;
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev =>
      window.addEventListener(ev, marcarAtividadeAdmin, { passive: true }));
    document.addEventListener('visibilitychange', conferirSessaoAdmin);
    adminVigia = setInterval(conferirSessaoAdmin, 30 * 1000);
  }

  function pararVigiaAdmin() {
    if (!adminVigia) return;
    clearInterval(adminVigia);
    adminVigia = null;
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev =>
      window.removeEventListener(ev, marcarAtividadeAdmin));
    document.removeEventListener('visibilitychange', conferirSessaoAdmin);
  }

  function conferirSessaoAdmin() {
    if (!isAdminAuthenticated) return;
    if (Date.now() - adminUltimaAtividade > ADMIN_INATIVIDADE_MS) {
      encerrarSessaoAdmin('Você saiu do painel por ficar 15 minutos sem usar. Entre de novo.');
    } else if (!adminSessaoDentroDoPrazo()) {
      encerrarSessaoAdmin('Sua sessão passou de 8 horas. Entre de novo por segurança.');
    }
  }

  async function encerrarSessaoAdmin(aviso, escopo = 'local') {
    isAdminAuthenticated = false;
    pararVigiaAdmin();
    try { sessionStorage.removeItem(ADMIN_LOGIN_EM_KEY); } catch (e) {}
    try { if (supabaseClient) await supabaseClient.auth.signOut({ scope: escopo }); } catch (e) {}
    const overlay = document.getElementById('adminOverlay');
    if (aviso && overlay && overlay.classList.contains('active')) renderAdminPinScreen(aviso);
  }

  function openAdminModal() {
    const overlay = document.getElementById('adminOverlay');
    if (!overlay) return;

    overlay.classList.add('active');

    if (!isAdminAuthenticated) {
      renderAdminPinScreen();
    } else {
      renderAdminTab('leads');
    }
  }

  function closeAdminModal() {
    const overlay = document.getElementById('adminOverlay');
    if (overlay) {
      overlay.classList.remove('active');
    }
  }

  // Login do painel: e-mail e senha de um usuário do Supabase Auth.
  // As regras do banco (supabase/seguranca.sql) só deixam e-mails da tabela admin_emails gravar.
  function showAdminPanel(tabsContainer, footer) {
    isAdminAuthenticated = true;
    iniciarVigiaAdmin();
    if (tabsContainer) tabsContainer.style.display = 'flex';
    if (footer) footer.style.display = 'flex';
    renderAdminTab('leads');
  }

  async function renderAdminPinScreen(aviso = '') {
    const body = document.getElementById('adminBody');
    const tabsContainer = document.querySelector('.admin-nav-tabs');
    const footer = document.querySelector('.admin-footer');
    if (tabsContainer) tabsContainer.style.display = 'none';
    if (footer) footer.style.display = 'none';
    if (!body) return;

    // Já entrou nesta janela há pouco: abre direto (se ainda estiver no prazo e for admin)
    if (supabaseClient && !aviso) {
      try {
        const { data } = await supabaseClient.auth.getSession();
        if (data && data.session) {
          if (adminSessaoDentroDoPrazo() && await usuarioEhAdmin()) { showAdminPanel(tabsContainer, footer); return; }
          await encerrarSessaoAdmin('');
        }
      } catch (e) { /* segue para o login */ }
    }

    body.innerHTML = `
      <form id="admin_login_form" style="text-align: center; max-width: 380px; margin: 30px auto; padding: 10px;" novalidate>
        <div style="display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: var(--bg-subtle); margin-bottom: 12px; color: var(--ink);">
          ${Icons.lock}
        </div>
        <h4 style="font-size: 1.4rem; font-weight: 800; margin: 8px 0 6px; color: var(--ink);">Área Administrativa</h4>
        <p style="font-size: 0.88rem; color: var(--ink-secondary); margin-bottom: 20px;">
          Entre com o e-mail e a senha cadastrados no Supabase da loja.
        </p>
        ${aviso ? `<p role="status" style="font-size: 0.84rem; color: #92400e; background: #fef3c7; border-radius: 10px; padding: 10px 12px; margin: -6px 0 16px;">${escapeHtml(aviso)}</p>` : ''}
        <label for="admin_login_email" class="sr-only">E-mail</label>
        <input type="email" id="admin_login_email" class="admin-input" placeholder="E-mail" autocomplete="username" style="margin-bottom: 10px; padding: 14px;" />
        <label for="admin_login_pass" class="sr-only">Senha</label>
        <input type="password" id="admin_login_pass" class="admin-input" placeholder="Senha" autocomplete="current-password" style="margin-bottom: 14px; padding: 14px;" />
        <button type="submit" id="admin_login_submit" class="btn btn-primary" style="width: 100%; min-height: 48px;">
          Entrar no painel
        </button>
        <div id="admin_login_error" role="alert" style="color: #dc2626; font-size: 0.84rem; margin-top: 10px; display: none;"></div>
      </form>
    `;

    const form = document.getElementById('admin_login_form');
    const emailInput = document.getElementById('admin_login_email');
    const passInput = document.getElementById('admin_login_pass');
    const submitBtn = document.getElementById('admin_login_submit');
    const errorEl = document.getElementById('admin_login_error');
    const showError = msg => { if (errorEl) { errorEl.textContent = msg; errorEl.style.display = 'block'; } };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient) { showError('Sem conexão com o Supabase. Recarregue a página e tente de novo.'); return; }
      const email = emailInput.value.trim();
      const password = passInput.value;
      if (!email || !password) { showError('Preencha e-mail e senha.'); return; }
      const travado = minutosDeBloqueio();
      if (travado) { showError(`Muitas tentativas erradas. Tente de novo em ${travado} min.`); return; }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Entrando…';
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      const ehAdmin = !error && await usuarioEhAdmin();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Entrar no painel';
      if (error || !ehAdmin) {
        if (!error) await encerrarSessaoAdmin('');
        const t = registrarFalhaLogin();
        const restantes = ADMIN_MAX_TENTATIVAS - t.n;
        showError(t.ate
          ? `Muitas tentativas erradas. O login ficou travado por ${minutosDeBloqueio()} min.`
          : (error ? 'E-mail ou senha incorretos.' : 'Este e-mail não tem acesso ao painel.')
            + (restantes <= 2 ? ` Restam ${restantes} tentativa(s).` : ''));
        passInput.value = '';
        passInput.focus();
        return;
      }
      try {
        localStorage.removeItem(ADMIN_TENTATIVAS_KEY);
        sessionStorage.setItem(ADMIN_LOGIN_EM_KEY, String(Date.now()));
      } catch (e) {}
      showAdminPanel(tabsContainer, footer);
    });
    setTimeout(() => emailInput && emailInput.focus(), 150);
  }

  function compressImageToDataUrl(file, maxWidth = 640, maxHeight = 640, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          // Gera JPEG otimizado (~30KB a 45KB) perfeitamente armazenável
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setupImageUpload(fileInputId, targetInputId, previewImgId, triggerBtnId) {
    const fileInput = document.getElementById(fileInputId);
    const targetInput = document.getElementById(targetInputId);
    const previewImg = document.getElementById(previewImgId);
    if (!fileInput || !targetInput) return;

    if (triggerBtnId) {
      const triggerBtn = document.getElementById(triggerBtnId);
      if (triggerBtn) {
        triggerBtn.onclick = (e) => {
          e.preventDefault();
          fileInput.click();
        };
      }
    }

    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        alert("Por favor, selecione um arquivo de imagem válido (PNG, JPG, WEBP).");
        return;
      }
      try {
        if (previewImg) previewImg.style.opacity = '0.4';
        const compressedDataUrl = await compressImageToDataUrl(file, 640, 640, 0.82);
        targetInput.value = compressedDataUrl;
        if (previewImg) {
          previewImg.src = compressedDataUrl;
          previewImg.style.opacity = '1';
        }
      } catch (err) {
        console.error("Erro na compressão de imagem:", err);
        const reader = new FileReader();
        reader.onload = (event) => {
          targetInput.value = event.target.result;
          if (previewImg) {
            previewImg.src = event.target.result;
            previewImg.style.opacity = '1';
          }
        };
        reader.readAsDataURL(file);
      }
    });

    const updatePreview = () => {
      if (previewImg && targetInput && typeof targetInput.value === 'string' && targetInput.value.trim()) {
        previewImg.src = targetInput.value.trim();
      }
    };
    targetInput.addEventListener('input', updatePreview);
    targetInput.addEventListener('change', updatePreview);
    if (previewImg) {
      previewImg.onerror = () => {
        previewImg.src = '/assets/hero-banner-2026.jpg';
      };
    }
  }

  function syncProductsFromInputs() {
    AppConfig.products.forEach((p, idx) => {
      const titleEl = document.getElementById(`admin_p_title_${idx}`);
      if (titleEl) p.title = titleEl.value.trim();
      const badgeEl = document.getElementById(`admin_p_badge_${idx}`);
      if (badgeEl) p.badge = badgeEl.value.trim();
      const kickerEl = document.getElementById(`admin_p_kicker_${idx}`);
      if (kickerEl) p.kicker = kickerEl.value.trim();
      const descEl = document.getElementById(`admin_p_desc_${idx}`);
      if (descEl) p.desc = descEl.value.trim();
      const catEl = document.getElementById(`admin_p_cat_${idx}`);
      if (catEl) p.category = catEl.value;
      p.brand = detectBrand(p.title, p.category);
      if (!Array.isArray(p.conditions) || !p.conditions.length) {
        p.conditions = p.category === 'seminovos' ? ['seminovo'] : ['novo'];
      }
      const imgEl = document.getElementById(`admin_p_img_${idx}`);
      if (imgEl && imgEl.value.trim()) p.img = imgEl.value.trim();
      const garantiaEl = document.getElementById(`admin_p_garantia_${idx}`);
      if (garantiaEl) {
        p.specs = p.specs || {};
        p.specs.garantia = garantiaEl.value.trim();
      }
    });

    // AUTO-INSERÇÃO: Se o administrador preencheu o formulário de novo aparelho e clicou em "Salvar Alterações",
    // insere o novo aparelho automaticamente antes de salvar, evitando perda de dados!
    const newTitleEl = document.getElementById('new_prod_title');
    if (newTitleEl && newTitleEl.value.trim()) {
      const title = newTitleEl.value.trim();
      const catEl = document.getElementById('new_prod_category');
      const badgeEl = document.getElementById('new_prod_badge');
      const kickerEl = document.getElementById('new_prod_kicker');
      const garantiaEl = document.getElementById('new_prod_garantia');
      const descEl = document.getElementById('new_prod_desc');
      const imgEl = document.getElementById('new_prod_img');

      const newCategory = catEl ? catEl.value : 'apple';
      const newProduct = {
        id: 'prod-' + Date.now(),
        brand: detectBrand(title, newCategory),
        conditions: newCategory === 'seminovos' ? ['seminovo'] : ['novo'],
        highlights: [],
        category: newCategory,
        title: title,
        badge: (badgeEl && badgeEl.value.trim()) || 'Destaque Loja',
        kicker: (kickerEl && kickerEl.value.trim()) || 'Pronta Entrega em Petrolina',
        desc: (descEl && descEl.value.trim()) || 'Procedência comprovada, revisado em 32 pontos e garantia de loja.',
        dark: (catEl && catEl.value === 'apple' && AppConfig.products.length % 2 === 0),
        img: (imgEl && imgEl.value.trim()) || '/assets/apple-showcase.jpg',
        specs: {
          garantia: (garantiaEl && garantiaEl.value.trim()) || 'Garantia de Loja',
          revisao: '32 Pontos Inspecionados',
          troca: 'Aceitamos seu Usado'
        }
      };

      AppConfig.products.unshift(newProduct);
      newTitleEl.value = '';
    }
  }

  let activeAdminTab = 'leads';
  let activeFunnelMode = 'buy';
  let activeFunnelView = 'chart';

  // =========================================================
  // ABA "LEADS & VENDAS": a equipe marca quem virou cliente
  // e a Edge Function "meta-conversoes" avisa a Meta.
  // =========================================================
  const LEAD_STAGES = {
    novo: { label: 'Novo', color: '#64748b', bg: '#f1f5f9' },
    qualificado: { label: 'Qualificado', color: '#1d4ed8', bg: '#dbeafe' },
    comprou: { label: 'Comprou', color: '#047857', bg: '#d1fae5' },
    consertou: { label: 'Consertou', color: '#047857', bg: '#d1fae5' },
    desqualificado: { label: 'Desqualificado', color: '#b91c1c', bg: '#fee2e2' }
  };
  const LeadsView = { rows: [], filter: 'todos', search: '', loading: false, error: '' };

  function leadFunnelLabel(lead) {
    if (lead.funnel_mode === 'buy') return 'Compra';
    if (lead.funnel_mode === 'repair') return 'Conserto';
    if (lead.funnel_mode === 'vip') return 'Grupo VIP';
    return 'WhatsApp';
  }

  function formatLeadDate(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function formatBRL(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '';
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function formatPhoneBR(digits) {
    const d = String(digits || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return d;
  }

  function leadMetaSummary(lead) {
    const ev = lead.meta_eventos || {};
    const names = { lead: 'Lead', qualificado: 'Qualificado', comprou: 'Compra', consertou: 'Conserto' };
    const parts = Object.keys(names).filter(k => ev[k]).map(k => {
      const e = ev[k];
      return e.ok
        ? `<span style="color:#047857;">${names[k]} ✓</span>`
        : `<span style="color:#b91c1c;" title="${escapeHtml(e.erro || '')}">${names[k]} ✕</span>`;
    });
    return parts.length ? parts.join(' · ') : '<span style="color: var(--ink-muted);">nada enviado ainda</span>';
  }

  function leadMatchesFilter(lead) {
    const st = lead.status || 'novo';
    if (LeadsView.filter === 'todos') return true;
    if (LeadsView.filter === 'vendas') return st === 'comprou' || st === 'consertou';
    return st === LeadsView.filter;
  }

  async function loadLeads() {
    if (!supabaseClient) { LeadsView.error = 'Sem conexão com o Supabase.'; return; }
    LeadsView.loading = true;
    LeadsView.error = '';
    try {
      let q = supabaseClient.from('leads').select('*').order('created_at', { ascending: false }).limit(200);
      const term = LeadsView.search.replace(/[^\p{L}\p{N}\s-]/gu, '').trim();
      if (term) q = q.or(`lead_code.ilike.%${term}%,customer_name.ilike.%${term}%,telefone.ilike.%${term.replace(/\D/g, '') || term}%`);
      let { data, error } = await q;
      if (error && /telefone/.test(error.message || '') && term) {
        ({ data, error } = await supabaseClient.from('leads').select('*').or(`lead_code.ilike.%${term}%,customer_name.ilike.%${term}%`).order('created_at', { ascending: false }).limit(200));
      }
      if (error) throw error;
      LeadsView.rows = data || [];
    } catch (err) {
      LeadsView.error = 'Não consegui carregar os leads: ' + (err.message || err);
    } finally {
      LeadsView.loading = false;
    }
  }

  function renderLeadCard(lead) {
    const st = LEAD_STAGES[lead.status] || LEAD_STAGES.novo;
    const code = escapeHtml(lead.lead_code || '');
    const isRepair = lead.funnel_mode === 'repair';
    const valor = lead.valor !== null && lead.valor !== undefined ? String(lead.valor).replace('.', ',') : '';
    return `
      <div class="lead-card" data-code="${code}">
        <div class="lead-card-top">
          <strong class="lead-code">${code || '(sem código)'}</strong>
          <span class="lead-pill" style="color:${st.color}; background:${st.bg};">${st.label}</span>
          <span class="lead-pill">${leadFunnelLabel(lead)}</span>
          <span class="lead-pill">${escapeHtml(lead.origem || lead.utm_source || 'Direto')}</span>
          <span class="lead-date">${formatLeadDate(lead.created_at)}</span>
        </div>
        <div class="lead-desc">
          ${lead.customer_name ? `<strong>${escapeHtml(lead.customer_name)}</strong> · ` : ''}${escapeHtml(lead.customer_interest || '')}
          ${lead.target_unit ? ` · <span style="color: var(--ink-muted);">${escapeHtml(lead.target_unit)}</span>` : ''}
          ${lead.utm_campaign ? `<br><span style="color: var(--ink-muted); font-size: 0.76rem;">Campanha: ${escapeHtml(lead.utm_campaign)}</span>` : ''}
        </div>
        ${lead.lead_code ? `
        <div class="lead-fields">
          <label>Telefone do cliente
            <input type="tel" class="admin-input lead-phone" inputmode="tel" placeholder="(87) 99999-9999" value="${escapeHtml(formatPhoneBR(lead.telefone))}">
          </label>
          <label>Valor (R$)
            <input type="text" class="admin-input lead-value" inputmode="decimal" placeholder="${isRepair ? 'ex.: 250' : 'ex.: 3.200'}" value="${escapeHtml(valor)}">
          </label>
        </div>
        <div class="lead-actions">
          <button type="button" class="lead-btn" data-stage="qualificado">✓ Qualificado</button>
          <button type="button" class="lead-btn lead-btn-win" data-stage="comprou">💰 Comprou</button>
          <button type="button" class="lead-btn lead-btn-win" data-stage="consertou">🔧 Consertou</button>
          <button type="button" class="lead-btn lead-btn-lose" data-stage="desqualificado">✕ Desqualificado</button>
        </div>
        <div class="lead-meta">Meta: ${leadMetaSummary(lead)}</div>
        <div class="lead-msg" role="status"></div>
        ` : '<div class="lead-meta">Lead antigo, sem código RP: não dá para enviar à Meta.</div>'}
      </div>`;
  }

  function renderLeadsList() {
    const list = document.getElementById('leads_list');
    const stats = document.getElementById('leads_stats');
    if (!list) return;
    if (LeadsView.loading) { list.innerHTML = '<p style="color: var(--ink-muted);">Carregando leads…</p>'; return; }
    if (LeadsView.error) { list.innerHTML = `<p style="color:#b91c1c;">${escapeHtml(LeadsView.error)}</p>`; return; }
    const rows = LeadsView.rows.filter(leadMatchesFilter);
    if (stats) {
      const all = LeadsView.rows;
      const count = (fn) => all.filter(fn).length;
      const sales = all.filter(l => l.status === 'comprou' || l.status === 'consertou');
      const total = sales.reduce((s, l) => s + (Number(l.valor) || 0), 0);
      stats.innerHTML = `
        <span><strong>${all.length}</strong> leads</span>
        <span><strong>${count(l => l.status === 'qualificado')}</strong> qualificados</span>
        <span><strong>${count(l => l.status === 'comprou')}</strong> compras</span>
        <span><strong>${count(l => l.status === 'consertou')}</strong> consertos</span>
        <span><strong>${formatBRL(total)}</strong> faturado</span>`;
    }
    list.innerHTML = rows.length ? rows.map(renderLeadCard).join('') : '<p style="color: var(--ink-muted);">Nenhum lead aqui.</p>';
  }

  async function saveLeadStage(card, stage) {
    const code = card.getAttribute('data-code');
    const phoneRaw = card.querySelector('.lead-phone').value.trim();
    const valueRaw = card.querySelector('.lead-value').value.trim();
    const msg = card.querySelector('.lead-msg');
    const show = (text, ok) => { msg.textContent = text; msg.style.color = ok ? '#047857' : '#b91c1c'; };
    const phoneDigits = phoneRaw.replace(/\D/g, '');
    if (phoneRaw && (phoneDigits.length < 10 || phoneDigits.length > 13)) { show('Telefone incompleto. Use DDD + número.', false); return; }
    const value = valueRaw ? Number(valueRaw.replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')) : null;
    if (valueRaw && !Number.isFinite(value)) { show('Valor inválido.', false); return; }
    if ((stage === 'comprou' || stage === 'consertou') && !(value > 0)) { show('Coloque o valor da venda ou do conserto.', false); return; }

    card.querySelectorAll('.lead-btn').forEach(b => { b.disabled = true; });
    show('Salvando…', true);
    const body = { acao: 'etapa', codigo: code, etapa: stage, valor: value };
    // Campo que já estava vazio não é enviado: a extensão do WhatsApp pode ter salvo o telefone
    // depois que esta lista abriu, e mandar vazio apagaria o número.
    const phoneShown = (LeadsView.rows.find(l => l.lead_code === code) || {}).telefone;
    if (phoneRaw || phoneShown) body.telefone = phoneRaw;
    let result = null;
    let fnError = '';
    let fnStatus = 0;
    try {
      const { data, error } = await supabaseClient.functions.invoke('meta-conversoes', { body });
      if (error) {
        fnStatus = (error.context && error.context.status) || 0;
        try { const j = await error.context.json(); fnError = j.erro || j.message || error.message; } catch (e) { fnError = error.message || String(error); }
      } else {
        result = data;
      }
    } catch (err) {
      fnError = err.message || String(err);
    }

    // A função respondeu com um erro de dado (telefone, valor, login): mostra e não salva.
    if (fnStatus >= 400 && fnStatus < 500 && fnStatus !== 404) {
      card.querySelectorAll('.lead-btn').forEach(b => { b.disabled = false; });
      show(fnError, false);
      return;
    }

    const idx = LeadsView.rows.findIndex(l => l.lead_code === code);
    if (result && result.ok) {
      if (idx >= 0 && result.lead) LeadsView.rows[idx] = Object.assign({}, LeadsView.rows[idx], result.lead);
      const failed = Object.values(result.meta || {}).filter(r => r && !r.ok);
      renderLeadsList();
      const newCard = document.querySelector(`.lead-card[data-code="${code}"]`);
      if (newCard) {
        const m = newCard.querySelector('.lead-msg');
        if (failed.length) { m.textContent = 'Salvo, mas a Meta recusou: ' + (failed[0].erro || ''); m.style.color = '#b91c1c'; }
        else { m.textContent = stage === 'desqualificado' ? 'Salvo.' : 'Salvo e enviado para a Meta.'; m.style.color = '#047857'; }
      }
      return;
    }

    // A função ainda não foi publicada (ou deu erro): salva direto no banco, sem avisar a Meta.
    const changes = { status: stage, etapa_em: new Date().toISOString() };
    if (phoneRaw) changes.telefone = (phoneDigits.length <= 11 ? '55' : '') + phoneDigits;
    if (value !== null) changes.valor = value;
    const { error: upErr } = await supabaseClient.from('leads').update(changes).eq('lead_code', code);
    card.querySelectorAll('.lead-btn').forEach(b => { b.disabled = false; });
    if (upErr) { show('Não salvou: ' + (fnError || upErr.message), false); return; }
    if (idx >= 0) LeadsView.rows[idx] = Object.assign({}, LeadsView.rows[idx], changes);
    renderLeadsList();
    const newCard = document.querySelector(`.lead-card[data-code="${code}"]`);
    if (newCard) {
      const m = newCard.querySelector('.lead-msg');
      m.textContent = 'Salvo no painel, mas NÃO enviado para a Meta' + (fnError ? ` (${fnError})` : '') + '.';
      m.style.color = '#b45309';
    }
  }

  async function renderLeadsTab(body) {
    body.innerHTML = `
      <h4 style="margin-bottom: 6px; font-weight: 800;">Leads & Vendas</h4>
      <p style="font-size: 0.84rem; color: var(--ink-secondary); margin: 0 0 14px;">
        Procure pelo código <strong>RP-XXXXX</strong> que chega na mensagem do WhatsApp, cole o telefone do cliente e marque a etapa.
        Qualificado, Comprou e Consertou são enviados para a Meta, que passa a buscar mais clientes parecidos.
        Marque em até 7 dias: depois disso a Meta não aceita.
      </p>
      <div class="leads-toolbar">
        <input type="search" id="leads_search" class="admin-input" placeholder="Buscar código RP, nome ou telefone" value="${escapeHtml(LeadsView.search)}">
        <select id="leads_filter" class="admin-input">
          <option value="todos">Todos</option>
          <option value="novo">Novos</option>
          <option value="qualificado">Qualificados</option>
          <option value="vendas">Compras e consertos</option>
          <option value="desqualificado">Desqualificados</option>
        </select>
        <button type="button" class="btn btn-outline" id="leads_reload" style="min-height: 42px;">Atualizar</button>
      </div>
      <div id="leads_stats" class="leads-stats"></div>
      <div id="leads_list"></div>`;

    const filterEl = document.getElementById('leads_filter');
    filterEl.value = LeadsView.filter;
    filterEl.addEventListener('change', () => { LeadsView.filter = filterEl.value; renderLeadsList(); });
    let searchTimer = null;
    document.getElementById('leads_search').addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(async () => {
        LeadsView.search = e.target.value;
        await loadLeads();
        renderLeadsList();
      }, 350);
    });
    document.getElementById('leads_reload').addEventListener('click', async () => {
      LeadsView.loading = true; renderLeadsList();
      await loadLeads(); renderLeadsList();
    });
    document.getElementById('leads_list').addEventListener('click', (e) => {
      const btn = e.target.closest('.lead-btn');
      if (!btn) return;
      const card = btn.closest('.lead-card');
      if (card) saveLeadStage(card, btn.getAttribute('data-stage'));
    });

    LeadsView.loading = true;
    renderLeadsList();
    await loadLeads();
    if (activeAdminTab === 'leads') renderLeadsList();
  }

  function renderAdminTab(tab = 'leads') {
    if (!isAdminAuthenticated) return; // sem login, fica na tela de entrar
    activeAdminTab = tab;
    const body = document.getElementById('adminBody');
    const tabs = document.querySelectorAll('.admin-nav-tab');
    tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-tab') === tab));

    if (!body) return;

    const adminFooter = document.querySelector('.admin-footer');
    if (adminFooter && isAdminAuthenticated) adminFooter.style.display = (tab === 'leads' || tab === 'metrics') ? 'none' : 'flex';

    if (tab === 'leads') {
      renderLeadsTab(body);
      return;
    }

    if (tab === 'units') {
      body.innerHTML = `
        <h4 style="margin-bottom: 16px; font-weight: 800; display: flex; align-items: center; gap: 8px;">${Icons.mapPin} Gestão das Lojas Físicas & WhatsApp</h4>
        
        <div style="background: var(--bg-subtle); padding: 18px; border-radius: 14px; margin-bottom: 20px;">
          <h5 style="font-weight: 700; margin-bottom: 12px; color: var(--apple-blue);">Unidade Santa Luzia</h5>
          <div class="admin-grid-2">
            <div class="admin-field-group">
              <label>WhatsApp (com DDD, somente dígitos):</label>
              <input type="text" class="admin-input" id="admin_sl_wa" value="${AppConfig.units.santaLuzia.whatsapp}">
            </div>
            <div class="admin-field-group">
              <label>Telefone Formatado:</label>
              <input type="text" class="admin-input" id="admin_sl_phone" value="${AppConfig.units.santaLuzia.phone}">
            </div>
          </div>
          <div class="admin-field-group">
            <label>Endereço Completo:</label>
            <input type="text" class="admin-input" id="admin_sl_addr" value="${AppConfig.units.santaLuzia.address}">
          </div>
          <div class="admin-field-group">
            <label>Horário de Atendimento:</label>
            <input type="text" class="admin-input" id="admin_sl_hours" value="${AppConfig.units.santaLuzia.hours || 'Seg a Sáb: 08h às 19h'}">
          </div>
        </div>

        <div style="background: var(--bg-subtle); padding: 18px; border-radius: 14px;">
          <h5 style="font-weight: 700; margin-bottom: 12px; color: var(--apple-blue);">Unidade Vila Eulália</h5>
          <div class="admin-grid-2">
            <div class="admin-field-group">
              <label>WhatsApp (com DDD, somente dígitos):</label>
              <input type="text" class="admin-input" id="admin_ve_wa" value="${AppConfig.units.vilaEulalia.whatsapp}">
            </div>
            <div class="admin-field-group">
              <label>Telefone Formatado:</label>
              <input type="text" class="admin-input" id="admin_ve_phone" value="${AppConfig.units.vilaEulalia.phone}">
            </div>
          </div>
          <div class="admin-field-group">
            <label>Endereço Completo:</label>
            <input type="text" class="admin-input" id="admin_ve_addr" value="${AppConfig.units.vilaEulalia.address}">
          </div>
          <div class="admin-field-group">
            <label>Horário de Atendimento:</label>
            <input type="text" class="admin-input" id="admin_ve_hours" value="${AppConfig.units.vilaEulalia.hours || 'Seg a Sáb: 08h às 19h'}">
          </div>
        </div>
      `;
    } else if (tab === 'announcements') {
      const ann = AppConfig.announcements || {};
      const imgs = AppConfig.images || {};
      body.innerHTML = `
        <h4 style="margin-bottom: 16px; font-weight: 800; display: flex; align-items: center; gap: 8px;">${Icons.sparkles} Avisos, Selos & Banners do Site</h4>
        
        <div class="admin-field-group">
          <label>Texto do Selo do Hero (Topo):</label>
          <div class="help-text">Aparece no topo do banner principal ao lado do logo Apple.</div>
          <input type="text" class="admin-input" id="admin_hero_badge" value="${ann.heroBadge || 'Novos & Seminovos • Assistência Especializada'}">
        </div>

        <div class="admin-field-group">
          <label>Frases da Tarja Deslizante (Marquee Ticker):</label>
          <div class="help-text">Separe as mensagens com " • " (ponto central) para rolar continuamente na tela.</div>
          <textarea class="admin-textarea" id="admin_marquee_text">${ann.marqueeText || 'iPhone 16 Pro & Pro Max • Samsung Galaxy Linha S & Linha A • Troca de Tela com Garantia • Troca de Bateria 100% Saúde • Seu Aparelho Usado na Troca • Unidade Santa Luzia • Unidade Vila Eulália • Até 18x Sem Juros no Cartão'}</textarea>
        </div>


        <div style="background: var(--bg-subtle); padding: 18px; border-radius: 14px;">
          <h5 style="font-weight: 700; margin-bottom: 14px; color: var(--apple-blue); display: flex; align-items: center; gap: 6px;">
            ${Icons.sparkles} Imagens & Banners Oficiais do Site
          </h5>

          <div class="admin-field-group">
            <label>Banner Principal (Hero - Topo):</label>
            <div class="help-text">Imagem destacada no início do site. Você pode enviar do celular/PC ou colar um link.</div>
            <div class="admin-img-row">
              <img src="${imgs.heroBanner || '/assets/apple-showcase.jpg'}" id="admin_hero_img_preview" class="admin-img-preview" alt="Preview Hero">
              <input type="text" class="admin-input" id="admin_hero_img_url" value="${imgs.heroBanner || '/assets/apple-showcase.jpg'}" style="flex: 1;">
              <button type="button" class="admin-upload-btn" id="admin_hero_img_btn">
                ${Icons.box} Trocar Imagem
              </button>
              <input type="file" id="admin_hero_img_file" accept="image/*" style="display: none;">
            </div>
          </div>
        </div>
      `;

      setTimeout(() => {
        setupImageUpload('admin_hero_img_file', 'admin_hero_img_url', 'admin_hero_img_preview', 'admin_hero_img_btn');
      }, 50);
    } else if (tab === 'products') {
      body.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
          <div>
            <h4 style="margin: 0; font-weight: 800; display: flex; align-items: center; gap: 8px;">
              ${Icons.smartphone} Gestão do Catálogo de Aparelhos (${AppConfig.products.length} modelos)
            </h4>
            <p style="font-size: 0.84rem; color: var(--ink-secondary); margin: 4px 0 0;">
              Cadastre novos modelos, edite destaques ou remova itens. Sem exibição de preços para valorizar o contato no WhatsApp.
            </p>
          </div>
          <button class="btn btn-primary" id="admin_toggle_add_box" style="font-size: 0.84rem; padding: 0 16px; min-height: 38px; display: inline-flex; align-items: center; gap: 6px;">
            ${Icons.sparkles} + Adicionar Aparelho
          </button>
        </div>

        <!-- Formulário para Inserir Novo Aparelho -->
        <div id="admin_add_prod_box" style="display: none; background: rgba(0, 113, 227, 0.05); border: 1.5px dashed var(--apple-blue); border-radius: 14px; padding: 18px; margin-bottom: 22px;">
          <h5 style="font-weight: 700; color: var(--apple-blue); margin-bottom: 12px; display: flex; align-items: center; gap: 6px;">
            ${Icons.sparkles} Cadastrar Novo Aparelho no Catálogo
          </h5>
          <div class="admin-grid-2">
            <div class="admin-field-group">
              <label>Categoria:</label>
              <select id="new_prod_category" class="admin-select">
                <option value="apple">Linha Apple (iPhone)</option>
                <option value="android">Linha Android (Samsung & Xiaomi)</option>
                <option value="seminovos">Seminovos com Garantia</option>
              </select>
            </div>
            <div class="admin-field-group">
              <label>Nome do Modelo:</label>
              <input type="text" class="admin-input" id="new_prod_title" placeholder="Ex: iPhone 15 128GB ou Galaxy S23">
            </div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field-group">
              <label>Badge de Destaque:</label>
              <input type="text" class="admin-input" id="new_prod_badge" placeholder="Ex: Lançamento, Destaque da Loja, Seminovo Premium" value="Destaque Loja">
            </div>
            <div class="admin-field-group">
              <label>Subtítulo / Kicker:</label>
              <input type="text" class="admin-input" id="new_prod_kicker" placeholder="Ex: Bateria 100% • Garantia de Loja" value="Pronta Entrega em Petrolina">
            </div>
          </div>
          <div class="admin-grid-2">
            <div class="admin-field-group">
              <label>Garantia / Procedência:</label>
              <input type="text" class="admin-input" id="new_prod_garantia" placeholder="Ex: Garantia de 90 Dias ou 1 Ano Apple" value="Garantia de Loja">
            </div>
            <div class="admin-field-group">
              <label>Descrição Rápida:</label>
              <input type="text" class="admin-input" id="new_prod_desc" placeholder="Ex: Impecável, testado em 32 pontos com procedência garantida.">
            </div>
          </div>
          <div class="admin-field-group">
            <label>Foto do Aparelho (Upload ou Link):</label>
            <div class="admin-img-row">
              <img src="/assets/apple-showcase.jpg" id="new_prod_img_preview" class="admin-img-preview" alt="Preview Novo">
              <input type="text" class="admin-input" id="new_prod_img" placeholder="Cole o link da foto ou escolha do celular/PC" value="/assets/apple-showcase.jpg" style="flex: 1;">
              <button type="button" class="admin-upload-btn" id="new_prod_btn">
                ${Icons.box} Escolher Foto
              </button>
              <input type="file" id="new_prod_file" accept="image/*" style="display: none;">
            </div>
          </div>
          <div style="display: flex; gap: 10px; margin-top: 6px;">
            <button class="btn btn-primary" id="new_prod_submit" style="font-size: 0.86rem; min-height: 40px; padding: 0 20px;">
              Confirmar e Inserir no Catálogo
            </button>
            <button class="btn btn-outline" id="new_prod_cancel" style="font-size: 0.86rem; min-height: 40px; padding: 0 16px;">
              Cancelar
            </button>
          </div>
        </div>

        <!-- Lista de Aparelhos Cadastrados -->
        <div id="admin_products_list">
          ${AppConfig.products.map((p, idx) => `
            <div class="admin-product-item">
              <div class="admin-product-header">
                <div>
                  <strong style="color: var(--ink); font-size: 1.05rem;">#${idx + 1} — ${p.title}</strong>
                  <span style="font-size: 0.74rem; margin-left: 8px; padding: 3px 8px; border-radius: 999px; background: rgba(0, 113, 227, 0.1); color: var(--apple-blue); font-weight: 700;">
                    ${(p.category || 'apple').toUpperCase()}
                  </span>
                </div>
                <button class="admin-del-prod-btn" data-del-idx="${idx}" title="Remover este modelo do catálogo">
                  ✕ Excluir
                </button>
              </div>
              <div class="admin-grid-2">
                <div class="admin-field-group">
                  <label>Título do Modelo:</label>
                  <input type="text" class="admin-input" id="admin_p_title_${idx}" value="${p.title}">
                </div>
                <div class="admin-field-group">
                  <label>Badge de Destaque:</label>
                  <input type="text" class="admin-input" id="admin_p_badge_${idx}" value="${p.badge || 'Destaque'}">
                </div>
              </div>
              <div class="admin-grid-2">
                <div class="admin-field-group">
                  <label>Subtítulo / Kicker:</label>
                  <input type="text" class="admin-input" id="admin_p_kicker_${idx}" value="${p.kicker || ''}">
                </div>
                <div class="admin-field-group">
                  <label>Garantia / Procedência:</label>
                  <input type="text" class="admin-input" id="admin_p_garantia_${idx}" value="${(p.specs && p.specs.garantia) || 'Garantia de Loja'}">
                </div>
              </div>
              <div class="admin-grid-2">
                <div class="admin-field-group">
                  <label>Categoria:</label>
                  <select id="admin_p_cat_${idx}" class="admin-select">
                    <option value="apple" ${p.category === 'apple' ? 'selected' : ''}>Linha Apple (iPhone)</option>
                    <option value="android" ${p.category === 'android' ? 'selected' : ''}>Linha Android (Samsung & Xiaomi)</option>
                    <option value="seminovos" ${p.category === 'seminovos' ? 'selected' : ''}>Seminovos com Garantia</option>
                  </select>
                </div>
                <div class="admin-field-group">
                  <label>Descrição Promocional:</label>
                  <input type="text" class="admin-input" id="admin_p_desc_${idx}" value="${p.desc || ''}">
                </div>
              </div>
              <div class="admin-field-group" style="margin-top: 10px;">
                <label>Foto do Aparelho (Upload ou Link):</label>
                <div class="admin-img-row">
                  <img src="${p.img || '/assets/apple-showcase.jpg'}" id="admin_p_preview_${idx}" class="admin-img-preview" alt="Preview ${p.title}">
                  <input type="text" class="admin-input" id="admin_p_img_${idx}" value="${p.img || '/assets/apple-showcase.jpg'}" style="flex: 1;">
                  <button type="button" class="admin-upload-btn" id="admin_p_btn_${idx}">
                    ${Icons.box} Trocar Foto
                  </button>
                  <input type="file" id="admin_p_file_${idx}" accept="image/*" style="display: none;">
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      setTimeout(() => {
        const toggleBtn = document.getElementById('admin_toggle_add_box');
        const box = document.getElementById('admin_add_prod_box');
        const cancelBtn = document.getElementById('new_prod_cancel');
        const submitBtn = document.getElementById('new_prod_submit');

        setupImageUpload('new_prod_file', 'new_prod_img', 'new_prod_img_preview', 'new_prod_btn');
        AppConfig.products.forEach((_, idx) => {
          setupImageUpload(`admin_p_file_${idx}`, `admin_p_img_${idx}`, `admin_p_preview_${idx}`, `admin_p_btn_${idx}`);
        });

        if (toggleBtn && box) {
          toggleBtn.addEventListener('click', () => {
            box.style.display = box.style.display === 'none' ? 'block' : 'none';
            if (box.style.display === 'block') {
              const titleIn = document.getElementById('new_prod_title');
              if (titleIn) titleIn.focus();
            }
          });
        }

        if (cancelBtn && box) {
          cancelBtn.addEventListener('click', () => {
            box.style.display = 'none';
          });
        }

        if (submitBtn) {
          submitBtn.addEventListener('click', () => {
            const titleEl = document.getElementById('new_prod_title');
            const title = titleEl ? titleEl.value.trim() : '';
            if (!title) {
              alert("Por favor, digite o nome do modelo do aparelho.");
              if (titleEl) titleEl.focus();
              return;
            }

            syncProductsFromInputs();
            saveConfig(AppConfig);
            renderCatalog();
            renderAdminTab('products');
            alert(`Aparelho "${title}" cadastrado com sucesso no catálogo!`);
          });
        }

        // Deleção de produtos
        document.querySelectorAll('.admin-del-prod-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const idx = parseInt(btn.getAttribute('data-del-idx'), 10);
            const targetProd = AppConfig.products[idx];
            if (targetProd && confirm(`Tem certeza que deseja remover "${targetProd.title}" do catálogo?`)) {
              syncProductsFromInputs();
              AppConfig.products.splice(idx, 1);
              saveConfig(AppConfig);
              renderCatalog();
              renderAdminTab('products');
            }
          });
        });
      }, 50);
    } else if (tab === 'feedbacks') {
      const fbs = AppConfig.feedbacks || [];
      body.innerHTML = `
        <h4 style="margin-bottom: 16px; font-weight: 800; display: flex; align-items: center; gap: 8px;">
          💬 Galeria de Prints & Feedbacks de Clientes
        </h4>
        <p style="font-size: 0.86rem; color: var(--ink-secondary); margin-bottom: 20px;">
          Adicione prints de conversas do WhatsApp, directs ou Stories do Instagram de clientes elogiando os consertos, compra de aparelhos e agilidade da loja.
        </p>

        <!-- Formulário Adicionar Novo Print -->
        <div style="background: var(--bg-subtle); padding: 18px; border-radius: 14px; margin-bottom: 24px; border: 1px dashed var(--apple-blue);">
          <h5 style="font-weight: 700; margin-bottom: 12px; color: var(--apple-blue);">+ Adicionar Novo Print de Feedback</h5>
          <div class="admin-grid-2">
            <div class="admin-field-group">
              <label>Legenda / Descrição do Feedback:</label>
              <input type="text" class="admin-input" id="new_fb_caption" placeholder="Ex: iPhone 13 entregue em 40 minutos com garantia na Unidade Santa Luzia">
            </div>
            <div class="admin-field-group">
              <label>Foto do Print (Upload do Computador/Celular ou URL):</label>
              <div class="admin-img-row">
                <input type="text" class="admin-input" id="new_fb_url" placeholder="URL da foto ou envie o arquivo">
                <button type="button" class="admin-upload-btn" id="new_fb_upload_btn">
                  ${Icons.box} Enviar Foto
                </button>
                <input type="file" id="new_fb_file" accept="image/*" style="display: none;">
              </div>
            </div>
          </div>

          <div id="new_fb_preview_box" style="display: none; margin-top: 12px; align-items: center; gap: 12px;">
            <img id="new_fb_preview_img" src="" style="width: 70px; height: 90px; object-fit: cover; border-radius: 8px; border: 1px solid var(--line);" />
            <span style="font-size: 0.8rem; color: #16a34a; font-weight: 700;">✓ Foto selecionada e pronta para inserir</span>
          </div>

          <div style="margin-top: 14px;">
            <button type="button" class="btn btn-primary" id="new_fb_submit_btn" style="min-height: 40px; font-size: 0.86rem; padding: 0 20px;">
              Inserir Print na Galeria
            </button>
          </div>
        </div>

        <!-- Lista de Prints Atuais -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
          <h5 style="font-weight: 700; color: var(--ink); margin: 0;">Prints Atualmente no Site (${fbs.length})</h5>
          <button type="button" class="btn btn-outline" id="btn_reset_feedbacks" onclick="window.resetFeedbackPrints()" style="font-size: 0.78rem; padding: 4px 12px; color: #dc2626; border-color: #fca5a5;">
            Restaurar Prints Padrão
          </button>
        </div>

        <div id="admin_feedbacks_list">
          ${fbs.length === 0 ? '<p style="color: var(--ink-muted); font-size: 0.85rem; padding: 20px; text-align: center;">Nenhum print cadastrado no momento. Use o formulário acima para adicionar!</p>' : ''}
          ${fbs.map((fb, idx) => `
            <div class="admin-feedback-card">
              <img src="${fb.img}" class="admin-feedback-thumb" alt="Thumbnail Print #${idx + 1}" />
              <div style="flex: 1;">
                <label style="font-size: 0.78rem; font-weight: 700; color: var(--ink-muted); display: block; margin-bottom: 4px;">Legenda / Descrição:</label>
                <input type="text" class="admin-input" id="admin_fb_caption_${idx}" value="${fb.caption || ''}" placeholder="Descrição do feedback">
              </div>
              <button type="button" class="admin-del-prod-btn admin-del-fb-btn" onclick="window.deleteFeedbackPrint(${idx})" data-del-fb="${idx}">
                ✕ Excluir
              </button>
            </div>
          `).join('')}
        </div>
      `;

      // Funções globais de ação instantânea para os botões de feedback
      window.deleteFeedbackPrint = function (idx) {
        idx = parseInt(idx, 10);
        if (!AppConfig.feedbacks || !AppConfig.feedbacks[idx]) return;
        AppConfig.feedbacks.forEach((fb, i) => {
          const el = document.getElementById(`admin_fb_caption_${i}`);
          if (el) fb.caption = el.value.trim();
        });
        AppConfig.feedbacks.splice(idx, 1);
        saveConfig(AppConfig);
        syncToSupabase(AppConfig);
        renderFeedbacksGallery();
        renderAdminTab('feedbacks');
      };

      window.resetFeedbackPrints = function () {
        AppConfig.feedbacks = JSON.parse(JSON.stringify(DEFAULT_CONFIG.feedbacks || []));
        saveConfig(AppConfig);
        syncToSupabase(AppConfig);
        renderFeedbacksGallery();
        renderAdminTab('feedbacks');
      };

      setTimeout(() => {
        const fileInput = document.getElementById('new_fb_file');
        const uploadBtn = document.getElementById('new_fb_upload_btn');
        const urlInput = document.getElementById('new_fb_url');
        const prevBox = document.getElementById('new_fb_preview_box');
        const prevImg = document.getElementById('new_fb_preview_img');

        if (uploadBtn && fileInput) {
          uploadBtn.onclick = () => fileInput.click();
          fileInput.onchange = async (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
              try {
                const dataUrl = await compressImageToDataUrl(file, 900, 900, 0.82);
                if (urlInput) urlInput.value = dataUrl;
                if (prevImg) prevImg.src = dataUrl;
                if (prevBox) prevBox.style.display = 'flex';
              } catch (err) {
                console.error("Erro ao comprimir imagem:", err);
              }
            }
          };
        }

        const submitBtn = document.getElementById('new_fb_submit_btn');
        if (submitBtn) {
          submitBtn.onclick = () => {
            const caption = (document.getElementById('new_fb_caption')?.value || '').trim();
            const img = (document.getElementById('new_fb_url')?.value || '').trim();
            if (!img) {
              alert("Por favor, selecione uma foto ou insira a URL da imagem.");
              return;
            }
            AppConfig.feedbacks = AppConfig.feedbacks || [];
            AppConfig.feedbacks.unshift({
              id: `fb_${Date.now()}`,
              caption: caption || 'Cliente satisfeito Restaura Phone Petrolina',
              img: img
            });
            saveConfig(AppConfig);
            syncToSupabase(AppConfig);
            renderFeedbacksGallery();
            renderAdminTab('feedbacks');
          };
        }

        document.querySelectorAll('.admin-del-fb-btn').forEach(btn => {
          btn.onclick = () => {
            const idx = parseInt(btn.getAttribute('data-del-fb'), 10);
            window.deleteFeedbackPrint(idx);
          };
        });
      }, 50);
    } else if (tab === 'tracking') {
      const isPixelActive = Boolean(AppConfig.tracking.metaPixelId);
      const isGoogleActive = Boolean(AppConfig.tracking.googleTagId);

      body.innerHTML = `
        <h4 style="margin-bottom: 16px; font-weight: 800; display: flex; align-items: center; gap: 8px;">${Icons.sparkles} Rastreamento Pro Meta Ads & Google Ads</h4>
        <p style="font-size: 0.88rem; color: var(--ink-secondary); margin-bottom: 20px;">
          Insira aqui os IDs de rastreamento das suas contas de anúncio. O site injeta as tags e dispara automaticamente os eventos de PageView, InitiateCheckout, Lead e Contact.
        </p>

        <div class="admin-field-group">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <label style="margin: 0;">Meta Pixel ID (Facebook / Instagram Ads):</label>
            <span style="font-size: 0.72rem; padding: 2px 8px; border-radius: 999px; background: ${isPixelActive ? 'rgba(52, 199, 89, 0.15)' : 'rgba(0,0,0,0.06)'}; color: ${isPixelActive ? '#15803d' : '#888'}; font-weight: 700;">
              ${isPixelActive ? '● Conectado' : '○ Não configurado'}
            </span>
          </div>
          <div class="help-text">Exemplo: 123456789012345</div>
          <input type="text" class="admin-input" id="admin_pixel_id" placeholder="Digite seu Meta Pixel ID" value="${AppConfig.tracking.metaPixelId || ''}">
        </div>

        <div class="admin-field-group">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <label style="margin: 0;">Google Tag ID (Google Analytics 4 / Google Ads):</label>
            <span style="font-size: 0.72rem; padding: 2px 8px; border-radius: 999px; background: ${isGoogleActive ? 'rgba(52, 199, 89, 0.15)' : 'rgba(0,0,0,0.06)'}; color: ${isGoogleActive ? '#15803d' : '#888'}; font-weight: 700;">
              ${isGoogleActive ? '● Conectado' : '○ Não configurado'}
            </span>
          </div>
          <div class="help-text">Exemplo: G-XXXXXXXXXX ou AW-XXXXXXXXXX</div>
          <input type="text" class="admin-input" id="admin_gtag_id" placeholder="Digite seu Google Tag ID" value="${escapeHtml(AppConfig.tracking.googleTagId || '')}">
        </div>

        <div class="admin-field-group">
          <label>ID do Google Ads (se o campo acima for do Analytics):</label>
          <div class="help-text">Exemplo: AW-123456789. Fica em Google Ads › Metas › Conversões › Tag do Google.</div>
          <input type="text" class="admin-input" id="admin_gads_id" placeholder="AW-..." value="${escapeHtml(AppConfig.tracking.googleAdsId || '')}">
        </div>

        <div class="admin-field-group">
          <label>Conversões do Google Ads (clique no WhatsApp):</label>
          <div class="help-text">Cole o "send_to" de cada conversão (AW-123456789/AbCdEf) ou só o rótulo (AbCdEf). Se deixar compra ou conserto vazio, usa a geral.</div>
          <input type="text" class="admin-input" id="admin_gads_conv_compra" placeholder="Compra de celular" value="${escapeHtml(AppConfig.tracking.googleAdsConvCompra || '')}" style="margin-bottom: 8px;">
          <input type="text" class="admin-input" id="admin_gads_conv_conserto" placeholder="Conserto / manutenção" value="${escapeHtml(AppConfig.tracking.googleAdsConvConserto || '')}" style="margin-bottom: 8px;">
          <input type="text" class="admin-input" id="admin_gads_conv_geral" placeholder="WhatsApp geral (botões das lojas e barra fixa)" value="${escapeHtml(AppConfig.tracking.googleAdsConvWhatsapp || '')}">
        </div>

        <div style="background: rgba(0, 113, 227, 0.08); padding: 16px; border-radius: 12px; border: 1px solid rgba(0, 113, 227, 0.2);">
          <strong style="color: var(--apple-blue); font-size: 0.9rem; display: flex; align-items: center; gap: 6px;">
            ${Icons.checkCircle} Rastreamento de UTMs Ativo:
          </strong>
          <p style="font-size: 0.82rem; color: var(--ink-secondary); margin-top: 4px;">
            A origem de cada visita (<code>utm_*</code>, <code>gclid</code>, <code>fbclid</code>) fica guardada por 90 dias. Todo contato pelo WhatsApp ganha um código (ex.: <code>RP-K7Q2M</code>) que aparece na mensagem e no lead salvo, junto com a origem e a campanha.<br><br>
            Para abrir o quiz direto pelo anúncio, use o link com <code>?quiz=conserto</code> ou <code>?quiz=compra</code>.
          </p>
        </div>
      `;
    } else if (tab === 'funnel') {
      const mode = activeFunnelMode || 'buy';
      const view = activeFunnelView || 'chart';
      const steps = getFunnelSteps(mode);

      body.innerHTML = `
        <div class="funnel-toolbar">
          <div>
            <h4 style="margin: 0; font-weight: 800; display: flex; align-items: center; gap: 8px;">
              ${Icons.sparkles} Construtor de Funil & Qualificação de Leads
            </h4>
            <p style="font-size: 0.84rem; color: var(--ink-secondary); margin: 4px 0 0;">
              Personalize cada pergunta, opções de resposta e defina o direcionamento exato do lead.
            </p>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <div class="funnel-tabs-group">
              <button type="button" class="funnel-subtab-btn ${mode === 'buy' ? 'active' : ''}" id="btn_funnel_mode_buy">
                ${Icons.smartphone} Compra de Aparelhos
              </button>
              <button type="button" class="funnel-subtab-btn ${mode === 'repair' ? 'active' : ''}" id="btn_funnel_mode_repair">
                ${Icons.tools} Assistência Técnica
              </button>
            </div>
            <div class="funnel-tabs-group">
              <button type="button" class="funnel-subtab-btn ${view === 'chart' ? 'active' : ''}" id="btn_funnel_view_chart">
                📊 Fluxograma
              </button>
              <button type="button" class="funnel-subtab-btn ${view === 'editor' ? 'active' : ''}" id="btn_funnel_view_editor">
                ✏️ Editor de Etapas
              </button>
            </div>
            <button type="button" class="btn btn-outline" id="btn_funnel_reset" style="font-size: 0.8rem; padding: 0 12px; min-height: 36px; color: #dc2626; border-color: #fca5a5;">
              Restaurar Padrão
            </button>
          </div>
        </div>

        ${view === 'chart' ? `
          <!-- MODO FLUXOGRAMA VISUAL -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
            <span style="font-size: 0.85rem; font-weight: 700; color: var(--ink);">
              Diagrama do Fluxo: <span style="color: var(--apple-blue);">${mode === 'buy' ? 'Funil de Venda/Compra' : 'Funil de Manutenção'}</span> (${steps.length} etapas ativas)
            </span>
            <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
              <button type="button" class="btn btn-primary" onclick="window.quickAddFunnelStep('${mode}')" style="font-size: 0.78rem; padding: 0 12px; min-height: 32px;">
                + Nova Etapa no Fluxo
              </button>
              <span style="font-size: 0.78rem; color: var(--ink-muted);">Dica: Use ◀ / ▶ para mover ou clique no bloco para editar.</span>
            </div>
          </div>

          <div class="flowchart-wrapper">
            <div class="flowchart-canvas">
              ${steps.map((step, idx) => `
                <div class="flowchart-node" data-node-idx="${idx}" title="Clique para editar esta etapa">
                  <div class="flowchart-node-header">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span class="flowchart-step-badge">Etapa ${idx + 1}</span>
                      <span style="font-size: 0.72rem; color: #94a3b8; font-family: monospace;">#${step.id}</span>
                    </div>
                    <div class="flowchart-node-actions">
                      <button type="button" class="flowchart-mini-btn" onclick="event.stopPropagation(); window.moveFunnelStep('${mode}', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Mover etapa para a Esquerda">◀</button>
                      <button type="button" class="flowchart-mini-btn" onclick="event.stopPropagation(); window.moveFunnelStep('${mode}', ${idx}, 1)" ${idx === steps.length - 1 ? 'disabled' : ''} title="Mover etapa para a Direita">▶</button>
                      <button type="button" class="flowchart-edit-trigger-btn" onclick="event.stopPropagation(); window.openFlowchartEditModal('${mode}', ${idx})" title="Editar Etapa Diretamente">✏️ Editar</button>
                    </div>
                  </div>
                  
                  <div class="flowchart-node-body" onclick="window.openFlowchartEditModal('${mode}', ${idx})" style="cursor: pointer;">
                    <h5 class="flowchart-node-title">${step.title}</h5>
                    <p class="flowchart-node-sub">${step.subtitle || 'Sem descrição'}</p>
                    
                    <div class="flowchart-branches-list">
                      ${(step.options || []).map(opt => `
                        <div class="flowchart-branch-item">
                          <span class="flowchart-branch-label" title="${opt.label}">
                            <span style="color: #38bdf8;">•</span> ${opt.label}
                          </span>
                          <span class="flowchart-route-tag ${opt.nextStep === 'finish' ? 'tag-finish' : ''}">
                            ➔ ${getRouteLabel(opt.nextStep, steps)}
                          </span>
                        </div>
                      `).join('')}
                    </div>
                  </div>
                </div>

                <div class="flowchart-connector">➔</div>
              `).join('')}

              <div class="flowchart-add-step-node" onclick="window.quickAddFunnelStep('${mode}')" title="Adicionar nova etapa neste funil">
                <div style="font-size: 1.5rem; margin-bottom: 4px;">➕</div>
                <div style="font-weight: 700; font-size: 0.88rem; color: #38bdf8;">Nova Etapa</div>
                <div style="font-size: 0.72rem; color: #94a3b8; margin-top: 2px;">Clique para criar</div>
              </div>

              <div class="flowchart-connector">➔</div>

              <div class="flowchart-end-node">
                <div style="font-size: 1.8rem; margin-bottom: 8px;">🎯</div>
                <h5 style="margin: 0 0 6px; font-size: 1rem; font-weight: 800; color: #10b981;">Atendimento WhatsApp</h5>
                <p style="font-size: 0.78rem; color: #a7f3d0; margin: 0; line-height: 1.4;">
                  Lead qualificado é gravado no <strong>Supabase</strong> para seu CRM e direcionado ao WhatsApp da unidade em Petrolina.
                </p>
              </div>
            </div>
          </div>
        ` : `
          <!-- MODO EDITOR DE ETAPAS DO FUNIL -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <span style="font-size: 0.88rem; font-weight: 700; color: var(--ink);">
              Editando Etapas do <span style="color: var(--apple-blue);">${mode === 'buy' ? 'Funil de Venda' : 'Funil de Reparo'}</span>
            </span>
            <button type="button" class="btn btn-primary" id="btn_funnel_add_step" style="font-size: 0.82rem; padding: 0 14px; min-height: 36px;">
              + Adicionar Nova Etapa
            </button>
          </div>

          <div id="funnel_steps_editor_list">
            ${steps.map((step, sIdx) => `
              <div class="funnel-step-editor-card" data-step-idx="${sIdx}">
                <div class="funnel-step-header">
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <span style="font-weight: 800; color: var(--apple-blue); font-size: 0.95rem;">Etapa #${sIdx + 1}</span>
                    <input type="text" class="admin-input" id="fn_step_id_${sIdx}" value="${step.id}" placeholder="ID da etapa (sem espaços)" style="width: 140px; font-family: monospace; font-size: 0.78rem; padding: 4px 8px;">
                    <div class="step-move-controls">
                      <button type="button" class="btn-step-move" onclick="window.moveFunnelStep('${mode}', ${sIdx}, -1)" ${sIdx === 0 ? 'disabled' : ''} title="Mover etapa para Cima">
                        ⬆ Subir
                      </button>
                      <button type="button" class="btn-step-move" onclick="window.moveFunnelStep('${mode}', ${sIdx}, 1)" ${sIdx === steps.length - 1 ? 'disabled' : ''} title="Mover etapa para Baixo">
                        ⬇ Descer
                      </button>
                    </div>
                  </div>
                  <button type="button" class="btn-del-step" data-step-idx="${sIdx}" style="background: none; border: none; color: #ef4444; font-size: 0.82rem; cursor: pointer; font-weight: 600;">
                    ✕ Excluir Etapa
                  </button>
                </div>

                <div class="admin-grid-2" style="margin-bottom: 12px;">
                  <div class="admin-field-group">
                    <label>Pergunta / Título da Etapa:</label>
                    <input type="text" class="admin-input" id="fn_step_title_${sIdx}" value="${step.title}">
                  </div>
                  <div class="admin-field-group">
                    <label>Subtítulo / Dica Explicativa:</label>
                    <input type="text" class="admin-input" id="fn_step_sub_${sIdx}" value="${step.subtitle || ''}">
                  </div>
                </div>

                <label style="font-size: 0.82rem; font-weight: 700; color: var(--ink); margin-bottom: 8px; display: block;">
                  Opções de Resposta & Direcionamento do Lead:
                </label>
                
                <div id="fn_options_container_${sIdx}">
                  ${(step.options || []).map((opt, oIdx) => `
                    <div class="funnel-opt-edit-row" data-opt-idx="${oIdx}">
                      <div>
                        <input type="text" class="admin-input" id="fn_opt_label_${sIdx}_${oIdx}" value="${opt.label}" placeholder="Texto da Opção">
                      </div>
                      <div>
                        <input type="text" class="admin-input" id="fn_opt_sub_${sIdx}_${oIdx}" value="${opt.sub || ''}" placeholder="Detalhe / Descrição">
                      </div>
                      <div>
                        <select class="admin-select" id="fn_opt_icon_${sIdx}_${oIdx}" style="font-size: 0.8rem;">
                          <option value="smartphone" ${opt.icon === 'smartphone' ? 'selected' : ''}>📱 Smartphone</option>
                          <option value="apple" ${opt.icon === 'apple' ? 'selected' : ''}>🍎 Apple iPhone</option>
                          <option value="android" ${opt.icon === 'android' ? 'selected' : ''}>🤖 Android</option>
                          <option value="tools" ${opt.icon === 'tools' ? 'selected' : ''}>🔧 Ferramentas</option>
                          <option value="sparkles" ${opt.icon === 'sparkles' ? 'selected' : ''}>✨ Destaque</option>
                          <option value="screenBroken" ${opt.icon === 'screenBroken' ? 'selected' : ''}>💔 Tela Quebrada</option>
                          <option value="batteryCharging" ${opt.icon === 'batteryCharging' ? 'selected' : ''}>🔋 Bateria</option>
                          <option value="waterDroplet" ${opt.icon === 'waterDroplet' ? 'selected' : ''}>💧 Água / Molhado</option>
                          <option value="microchip" ${opt.icon === 'microchip' ? 'selected' : ''}>⚡ Placa / Chip</option>
                          <option value="plug" ${opt.icon === 'plug' ? 'selected' : ''}>🔌 Conector</option>
                          <option value="clock" ${opt.icon === 'clock' ? 'selected' : ''}>⏱️ Urgente</option>
                          <option value="tradein" ${opt.icon === 'tradein' ? 'selected' : ''}>🔄 Troca de Usado</option>
                          <option value="creditCard" ${opt.icon === 'creditCard' ? 'selected' : ''}>💳 Cartão / Pix</option>
                          <option value="mapPin" ${opt.icon === 'mapPin' ? 'selected' : ''}>📍 Unidade Loja</option>
                          <option value="shieldCheck" ${opt.icon === 'shieldCheck' ? 'selected' : ''}>🛡️ Garantia</option>
                          <option value="box" ${opt.icon === 'box' ? 'selected' : ''}>📦 Novo Lacrado</option>
                        </select>
                      </div>
                      <div>
                        <select class="admin-select" id="fn_opt_next_${sIdx}_${oIdx}" style="font-size: 0.8rem; font-weight: 600; color: var(--apple-blue);">
                          <option value="next" ${(!opt.nextStep || opt.nextStep === 'next') ? 'selected' : ''}>➔ Próxima Etapa (Padrão)</option>
                          <option value="finish" ${opt.nextStep === 'finish' ? 'selected' : ''}>🎯 Finalizar (WhatsApp)</option>
                          ${steps.filter((_, otherIdx) => otherIdx !== sIdx).map(other => `
                            <option value="${other.id}" ${opt.nextStep === other.id ? 'selected' : ''}>
                              ➔ Ir para: ${other.title.slice(0, 24)}...
                            </option>
                          `).join('')}
                        </select>
                      </div>
                      <div>
                        <button type="button" class="btn-del-opt" data-step-idx="${sIdx}" data-opt-idx="${oIdx}" style="background: none; border: none; color: #94a3b8; font-size: 1rem; cursor: pointer;" title="Remover Opção">
                          ✕
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>

                <button type="button" class="btn btn-outline btn-add-opt" data-step-idx="${sIdx}" style="font-size: 0.78rem; padding: 4px 12px; margin-top: 6px;">
                  + Adicionar Opção
                </button>
              </div>
            `).join('')}
          </div>
        `}
      `;

      // Funções globais de manipulação e edição rápida do Funil
      window.moveFunnelStep = function (mode, index, direction) {
        index = parseInt(index, 10);
        direction = parseInt(direction, 10);
        syncFunnelFromInputs();
        const current = getFunnelSteps(mode);
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= current.length) return;
        const item = current.splice(index, 1)[0];
        current.splice(targetIndex, 0, item);
        AppConfig.funnels = AppConfig.funnels || {};
        AppConfig.funnels[mode] = current;
        saveConfig(AppConfig);
        syncToSupabase(AppConfig);
        renderAdminTab('funnel');
      };

      window.quickAddFunnelStep = function (mode) {
        syncFunnelFromInputs();
        const current = getFunnelSteps(mode);
        const newId = 'etapa_' + Date.now();
        current.push({
          id: newId,
          title: "Nova Pergunta de Qualificação",
          subtitle: "Selecione uma das opções abaixo:",
          options: [
            { id: "opt_1", icon: "smartphone", label: "Opção 1", sub: "Descrição da opção", nextStep: "next" },
            { id: "opt_2", icon: "sparkles", label: "Opção 2", sub: "Descrição da opção", nextStep: "finish" }
          ]
        });
        AppConfig.funnels = AppConfig.funnels || {};
        AppConfig.funnels[mode] = current;
        saveConfig(AppConfig);
        syncToSupabase(AppConfig);
        renderAdminTab('funnel');
        window.openFlowchartEditModal(mode, current.length - 1);
      };

      let activeFlowchartEditing = null;

      window.openFlowchartEditModal = function (mode, idx) {
        idx = parseInt(idx, 10);
        const steps = getFunnelSteps(mode);
        if (!steps[idx]) return;
        activeFlowchartEditing = {
          mode,
          idx,
          step: JSON.parse(JSON.stringify(steps[idx]))
        };
        renderFlowchartModalContent();
        const modal = document.getElementById('flowchartEditModal');
        if (modal) {
          modal.style.display = 'flex';
          modal.setAttribute('aria-hidden', 'false');
        }
      };

      window.closeFlowchartEditModal = function () {
        const modal = document.getElementById('flowchartEditModal');
        if (modal) {
          modal.style.display = 'none';
          modal.setAttribute('aria-hidden', 'true');
        }
        activeFlowchartEditing = null;
      };

      window.readFlowchartModalInputs = function () {
        if (!activeFlowchartEditing || !activeFlowchartEditing.step) return;
        const s = activeFlowchartEditing.step;
        const idEl = document.getElementById('fc_input_id');
        if (idEl && idEl.value.trim()) s.id = idEl.value.trim().replace(/\s+/g, '_');
        const titleEl = document.getElementById('fc_input_title');
        if (titleEl && titleEl.value.trim()) s.title = titleEl.value.trim();
        const subEl = document.getElementById('fc_input_sub');
        if (subEl) s.subtitle = subEl.value.trim();

        (s.options || []).forEach((opt, oIdx) => {
          const lEl = document.getElementById(`fc_opt_label_${oIdx}`);
          if (lEl && lEl.value.trim()) opt.label = lEl.value.trim();
          const sEl = document.getElementById(`fc_opt_sub_${oIdx}`);
          if (sEl) opt.sub = sEl.value.trim();
          const iEl = document.getElementById(`fc_opt_icon_${oIdx}`);
          if (iEl) opt.icon = iEl.value;
          const nEl = document.getElementById(`fc_opt_next_${oIdx}`);
          if (nEl) opt.nextStep = nEl.value;
        });
      };

      window.saveCurrentFlowchartModalStep = function (closeModal = true) {
        if (!activeFlowchartEditing) return;
        window.readFlowchartModalInputs();
        const { mode, idx, step } = activeFlowchartEditing;
        const current = getFunnelSteps(mode);
        if (current[idx]) {
          current[idx] = step;
          AppConfig.funnels = AppConfig.funnels || {};
          AppConfig.funnels[mode] = current;
          saveConfig(AppConfig);
          syncToSupabase(AppConfig);
        }
        if (closeModal) {
          window.closeFlowchartEditModal();
          renderAdminTab('funnel');
        }
      };

      function renderFlowchartModalContent() {
        if (!activeFlowchartEditing) return;
        const { mode, idx, step } = activeFlowchartEditing;
        const allSteps = getFunnelSteps(mode);

        const badge = document.getElementById('fc_modal_badge');
        if (badge) badge.textContent = `Etapa #${idx + 1}`;
        const heading = document.getElementById('fc_modal_heading');
        if (heading) heading.textContent = `Editar Etapa: ${step.title || 'Sem título'}`;

        const prevBtn = document.getElementById('fc_modal_btn_prev');
        if (prevBtn) {
          prevBtn.disabled = (idx === 0);
          prevBtn.onclick = () => {
            window.saveCurrentFlowchartModalStep(false);
            window.moveFunnelStep(mode, idx, -1);
            window.openFlowchartEditModal(mode, idx - 1);
          };
        }

        const nextBtn = document.getElementById('fc_modal_btn_next');
        if (nextBtn) {
          nextBtn.disabled = (idx === allSteps.length - 1);
          nextBtn.onclick = () => {
            window.saveCurrentFlowchartModalStep(false);
            window.moveFunnelStep(mode, idx, 1);
            window.openFlowchartEditModal(mode, idx + 1);
          };
        }

        const delBtn = document.getElementById('fc_modal_btn_del');
        if (delBtn) {
          delBtn.onclick = () => {
            if (confirm(`Excluir a etapa "${step.title}"?`)) {
              const curSteps = getFunnelSteps(mode);
              curSteps.splice(idx, 1);
              AppConfig.funnels = AppConfig.funnels || {};
              AppConfig.funnels[mode] = curSteps;
              saveConfig(AppConfig);
              syncToSupabase(AppConfig);
              window.closeFlowchartEditModal();
              renderAdminTab('funnel');
            }
          };
        }

        const saveBtn = document.getElementById('fc_modal_btn_save');
        if (saveBtn) {
          saveBtn.onclick = () => {
            window.saveCurrentFlowchartModalStep(true);
          };
        }

        const bodyEl = document.getElementById('fc_modal_body');
        if (!bodyEl) return;

        bodyEl.innerHTML = `
          <div class="admin-grid-2" style="margin-bottom: 14px;">
            <div class="admin-field-group">
              <label>ID da Etapa (sem espaços / chave única):</label>
              <input type="text" class="admin-input" id="fc_input_id" value="${step.id || ''}" style="font-family: monospace;">
            </div>
            <div class="admin-field-group">
              <label>Pergunta / Título no Quiz:</label>
              <input type="text" class="admin-input" id="fc_input_title" value="${step.title || ''}">
            </div>
          </div>

          <div class="admin-field-group" style="margin-bottom: 16px;">
            <label>Subtítulo / Dica Explicativa para o Cliente:</label>
            <input type="text" class="admin-input" id="fc_input_sub" value="${step.subtitle || ''}">
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <label style="font-size: 0.85rem; font-weight: 700; color: #f8fafc; margin: 0;">
              Opções de Resposta & Direcionamento do Lead:
            </label>
            <button type="button" class="btn btn-outline" id="fc_btn_add_opt" style="font-size: 0.76rem; padding: 3px 10px; color: #38bdf8; border-color: rgba(56, 189, 248, 0.4); min-height: 28px;">
              + Adicionar Opção
            </button>
          </div>

          <div id="fc_options_container">
            ${(step.options || []).map((opt, oIdx) => `
              <div class="fc-opt-edit-row" data-opt-idx="${oIdx}">
                <div>
                  <input type="text" class="admin-input" id="fc_opt_label_${oIdx}" value="${opt.label || ''}" placeholder="Texto da Opção">
                </div>
                <div>
                  <input type="text" class="admin-input" id="fc_opt_sub_${oIdx}" value="${opt.sub || ''}" placeholder="Detalhe / Descrição">
                </div>
                <div>
                  <select class="admin-select" id="fc_opt_icon_${oIdx}" style="font-size: 0.8rem;">
                    <option value="smartphone" ${opt.icon === 'smartphone' ? 'selected' : ''}>📱 Smartphone</option>
                    <option value="apple" ${opt.icon === 'apple' ? 'selected' : ''}>🍎 Apple iPhone</option>
                    <option value="android" ${opt.icon === 'android' ? 'selected' : ''}>🤖 Android</option>
                    <option value="tools" ${opt.icon === 'tools' ? 'selected' : ''}>🔧 Ferramentas</option>
                    <option value="sparkles" ${opt.icon === 'sparkles' ? 'selected' : ''}>✨ Destaque</option>
                    <option value="screenBroken" ${opt.icon === 'screenBroken' ? 'selected' : ''}>💔 Tela Quebrada</option>
                    <option value="batteryCharging" ${opt.icon === 'batteryCharging' ? 'selected' : ''}>🔋 Bateria</option>
                    <option value="waterDroplet" ${opt.icon === 'waterDroplet' ? 'selected' : ''}>💧 Água / Molhado</option>
                    <option value="microchip" ${opt.icon === 'microchip' ? 'selected' : ''}>⚡ Placa / Chip</option>
                    <option value="plug" ${opt.icon === 'plug' ? 'selected' : ''}>🔌 Conector</option>
                    <option value="clock" ${opt.icon === 'clock' ? 'selected' : ''}>⏱️ Urgente</option>
                    <option value="tradein" ${opt.icon === 'tradein' ? 'selected' : ''}>🔄 Troca de Usado</option>
                    <option value="creditCard" ${opt.icon === 'creditCard' ? 'selected' : ''}>💳 Cartão / Pix</option>
                    <option value="mapPin" ${opt.icon === 'mapPin' ? 'selected' : ''}>📍 Unidade Loja</option>
                    <option value="shieldCheck" ${opt.icon === 'shieldCheck' ? 'selected' : ''}>🛡️ Garantia</option>
                    <option value="box" ${opt.icon === 'box' ? 'selected' : ''}>📦 Novo Lacrado</option>
                  </select>
                </div>
                <div>
                  <select class="admin-select" id="fc_opt_next_${oIdx}" style="font-size: 0.8rem; font-weight: 600; color: #38bdf8;">
                    <option value="next" ${(!opt.nextStep || opt.nextStep === 'next') ? 'selected' : ''}>➔ Próxima Etapa (Padrão)</option>
                    <option value="finish" ${opt.nextStep === 'finish' ? 'selected' : ''}>🎯 Finalizar (WhatsApp)</option>
                    ${allSteps.filter((_, otherIdx) => otherIdx !== idx).map(other => `
                      <option value="${other.id}" ${opt.nextStep === other.id ? 'selected' : ''}>
                        ➔ Ir para: ${other.title.slice(0, 22)}...
                      </option>
                    `).join('')}
                  </select>
                </div>
                <div>
                  <button type="button" class="fc-opt-del-btn" data-del-opt="${oIdx}" style="background: none; border: none; color: #f87171; font-size: 1.1rem; cursor: pointer; padding: 4px;" title="Remover Opção">
                    ✕
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `;

        const addOptBtn = document.getElementById('fc_btn_add_opt');
        if (addOptBtn) {
          addOptBtn.onclick = () => {
            window.readFlowchartModalInputs();
            activeFlowchartEditing.step.options = activeFlowchartEditing.step.options || [];
            activeFlowchartEditing.step.options.push({
              id: `opt_${Date.now()}`,
              icon: 'smartphone',
              label: `Nova Alternativa ${activeFlowchartEditing.step.options.length + 1}`,
              sub: 'Descrição complementar',
              nextStep: 'next'
            });
            renderFlowchartModalContent();
          };
        }

        document.querySelectorAll('.fc-opt-del-btn').forEach(btn => {
          btn.onclick = () => {
            const oIdx = parseInt(btn.getAttribute('data-del-opt'), 10);
            window.readFlowchartModalInputs();
            if (activeFlowchartEditing.step.options && activeFlowchartEditing.step.options[oIdx]) {
              activeFlowchartEditing.step.options.splice(oIdx, 1);
              renderFlowchartModalContent();
            }
          };
        });
      }

      setTimeout(() => {
        const buyBtn = document.getElementById('btn_funnel_mode_buy');
        const repairBtn = document.getElementById('btn_funnel_mode_repair');
        if (buyBtn) {
          buyBtn.addEventListener('click', () => {
            syncFunnelFromInputs();
            activeFunnelMode = 'buy';
            renderAdminTab('funnel');
          });
        }
        if (repairBtn) {
          repairBtn.addEventListener('click', () => {
            syncFunnelFromInputs();
            activeFunnelMode = 'repair';
            renderAdminTab('funnel');
          });
        }

        const chartBtn = document.getElementById('btn_funnel_view_chart');
        const editorBtn = document.getElementById('btn_funnel_view_editor');
        if (chartBtn) {
          chartBtn.addEventListener('click', () => {
            syncFunnelFromInputs();
            activeFunnelView = 'chart';
            renderAdminTab('funnel');
          });
        }
        if (editorBtn) {
          editorBtn.addEventListener('click', () => {
            syncFunnelFromInputs();
            activeFunnelView = 'editor';
            renderAdminTab('funnel');
          });
        }

        const resetBtn = document.getElementById('btn_funnel_reset');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            if (confirm("Deseja restaurar as etapas originais deste funil?")) {
              AppConfig.funnels = AppConfig.funnels || {};
              AppConfig.funnels[activeFunnelMode] = JSON.parse(JSON.stringify(activeFunnelMode === 'buy' ? DEFAULT_BUY_FUNNEL : DEFAULT_REPAIR_FUNNEL));
              saveConfig(AppConfig);
              renderAdminTab('funnel');
            }
          });
        }

        const addStepBtn = document.getElementById('btn_funnel_add_step');
        if (addStepBtn) {
          addStepBtn.addEventListener('click', () => {
            syncFunnelFromInputs();
            const current = getFunnelSteps(activeFunnelMode);
            const newId = 'etapa_' + Date.now();
            current.push({
              id: newId,
              title: "Nova Pergunta de Qualificação",
              subtitle: "Selecione uma das opções abaixo:",
              options: [
                { id: "opt_1", icon: "smartphone", label: "Opção 1", sub: "Descrição da opção", nextStep: "next" },
                { id: "opt_2", icon: "sparkles", label: "Opção 2", sub: "Descrição da opção", nextStep: "finish" }
              ]
            });
            AppConfig.funnels[activeFunnelMode] = current;
            renderAdminTab('funnel');
          });
        }

        document.querySelectorAll('.btn-del-step').forEach(btn => {
          btn.addEventListener('click', () => {
            const sIdx = parseInt(btn.getAttribute('data-step-idx'), 10);
            const current = getFunnelSteps(activeFunnelMode);
            if (current[sIdx] && confirm(`Excluir a etapa "${current[sIdx].title}"?`)) {
              syncFunnelFromInputs();
              current.splice(sIdx, 1);
              AppConfig.funnels[activeFunnelMode] = current;
              renderAdminTab('funnel');
            }
          });
        });

        document.querySelectorAll('.btn-add-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            syncFunnelFromInputs();
            const sIdx = parseInt(btn.getAttribute('data-step-idx'), 10);
            const current = getFunnelSteps(activeFunnelMode);
            if (current[sIdx]) {
              current[sIdx].options = current[sIdx].options || [];
              const oLen = current[sIdx].options.length + 1;
              current[sIdx].options.push({
                id: `opt_${Date.now()}`,
                icon: "smartphone",
                label: `Nova Alternativa ${oLen}`,
                sub: "Descrição complementar",
                nextStep: "next"
              });
              AppConfig.funnels[activeFunnelMode] = current;
              renderAdminTab('funnel');
            }
          });
        });

        document.querySelectorAll('.btn-del-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            syncFunnelFromInputs();
            const sIdx = parseInt(btn.getAttribute('data-step-idx'), 10);
            const oIdx = parseInt(btn.getAttribute('data-opt-idx'), 10);
            const current = getFunnelSteps(activeFunnelMode);
            if (current[sIdx] && current[sIdx].options && current[sIdx].options[oIdx]) {
              current[sIdx].options.splice(oIdx, 1);
              AppConfig.funnels[activeFunnelMode] = current;
              renderAdminTab('funnel');
            }
          });
        });
      }, 50);
    } else if (tab === 'metrics') {
      renderQuizMetricsTab(body);
    } else if (tab === 'security') {
      body.innerHTML = `
        <h4 style="margin-bottom: 16px; font-weight: 800; display: flex; align-items: center; gap: 8px;">${Icons.lock} Segurança com SHA-256 & Backups</h4>
        
        <div style="background: var(--bg-subtle); padding: 18px; border-radius: 14px; margin-bottom: 24px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
            <h5 style="font-weight: 700; margin: 0; color: var(--apple-blue); display: flex; align-items: center; gap: 6px;">
              ${Icons.sparkles} Conexão Supabase Cloud & CRM Sync
            </h5>
            <span class="supabase-status-pill ${supabaseClient ? 'connected' : 'local'}">
              ${supabaseClient ? '● Supabase Conectado' : '○ Modo Local / Offline'}
            </span>
          </div>
          <p style="font-size: 0.82rem; color: var(--ink-secondary); margin-bottom: 14px;">
            Conecte seu projeto do Supabase para sincronizar aparelhos e o funil em tempo real e salvar leads qualificados no seu CRM.
          </p>

          <div class="admin-grid-2">
            <div class="admin-field-group">
              <label>URL do Projeto Supabase (Project URL):</label>
              <input type="text" class="admin-input" id="admin_supabase_url" placeholder="Ex: https://xyzcompany.supabase.co" value="${(AppConfig.supabase && AppConfig.supabase.url) || ''}">
            </div>
            <div class="admin-field-group">
              <label>Chave Anon Pública (anon / public key):</label>
              <input type="password" class="admin-input" id="admin_supabase_key" placeholder="Ex: eyJhbGciOiJIUzI1NiIsIn..." value="${(AppConfig.supabase && AppConfig.supabase.anonKey) || ''}">
            </div>
          </div>

          <div style="display: flex; gap: 10px; margin-top: 10px; align-items: center; flex-wrap: wrap;">
            <button type="button" class="btn btn-outline" id="adminTestSupabaseBtn" style="font-size: 0.84rem; min-height: 38px;">
              ⚡ Testar Conexão Supabase
            </button>
            <button type="button" class="btn btn-outline" id="adminToggleSqlBtn" style="font-size: 0.84rem; min-height: 38px;">
              📜 Ver Script SQL para o Supabase
            </button>
          </div>

          <div id="adminSqlBox" style="display: none; margin-top: 12px;">
            <span style="font-size: 0.78rem; font-weight: 700; color: var(--ink);">Copie e rode no SQL Editor do Supabase com 1 clique:</span>
            <pre class="sql-copy-box">-- Segurança do Supabase da Restaura Phone
-- Rode uma vez no Supabase: SQL Editor › New query › cole tudo › Run.
-- Antes, troque SEU-EMAIL@EXEMPLO.COM pelo e-mail de quem vai entrar no painel admin.

-- 1. Quem pode editar o site (e-mails liberados no painel admin)
CREATE TABLE IF NOT EXISTS public.admin_emails (email TEXT PRIMARY KEY);
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_emails (email) VALUES (lower('SEU-EMAIL@EXEMPLO.COM'))
  ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_emails WHERE email = lower(auth.jwt() -&gt;&gt; 'email'));
$$;

-- 2. Apaga as regras antigas (que deixavam qualquer um ler leads e alterar o site)
DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN SELECT policyname, tablename FROM pg_policies
           WHERE schemaname = 'public' AND tablename IN ('leads', 'site_config')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

-- 3. Configuração do site: todos leem, só admin grava
ALTER TABLE public.site_config ADD COLUMN IF NOT EXISTS feedbacks JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.site_config ADD COLUMN IF NOT EXISTS tracking JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "site_config: leitura publica" ON public.site_config FOR SELECT USING (true);
CREATE POLICY "site_config: admin insere" ON public.site_config FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "site_config: admin altera" ON public.site_config FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. Leads: o site só consegue CRIAR lead; ler, editar e apagar só admin
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leads: site cria" ON public.leads FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'novo' AND length(coalesce(customer_name, '')) &lt;= 80 AND length(answers::text) &lt;= 5000);
CREATE POLICY "leads: admin le" ON public.leads FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "leads: admin altera" ON public.leads FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "leads: admin apaga" ON public.leads FOR DELETE TO authenticated USING (public.is_admin());</pre>
          </div>
        </div>

        <div style="background: var(--bg-subtle); padding: 18px; border-radius: 14px; margin-bottom: 24px;">
          <h5 style="font-weight: 700; margin-bottom: 10px; color: var(--ink);">Conta do painel</h5>
          <p style="font-size: 0.82rem; color: var(--ink-secondary); margin-bottom: 14px;">
            Para trocar a senha ou liberar outra pessoa, use o Supabase: Authentication › Users, e a tabela admin_emails.
          </p>
          <button type="button" class="btn btn-outline" id="adminLogoutBtn" style="font-size: 0.86rem;">Sair do painel neste aparelho</button>
        </div>

        <div style="background: var(--bg-subtle); padding: 18px; border-radius: 14px;">
          <h5 style="font-weight: 700; margin-bottom: 10px; color: var(--ink);">Backup Completo das Configurações</h5>
          <p style="font-size: 0.82rem; color: var(--ink-secondary); margin-bottom: 16px;">
            Exporte todas as suas configurações em um arquivo JSON de segurança ou restaure em outro dispositivo.
          </p>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn btn-outline" id="adminExportBtn" style="font-size: 0.86rem;">
              ${Icons.box} Exportar Backup (JSON)
            </button>
            <label class="btn btn-outline" style="cursor: pointer; font-size: 0.86rem; margin: 0;">
              ${Icons.clipboard} Importar Backup
              <input type="file" id="adminImportFile" accept=".json" style="display: none;">
            </label>
            <button class="btn btn-outline" id="adminResetBtn" style="color: #dc2626; border-color: #fca5a5; font-size: 0.86rem;">
              Restaurar Padrões de Fábrica
            </button>
          </div>
        </div>
      `;

      setTimeout(() => {
        const expBtn = document.getElementById('adminExportBtn');
        if (expBtn) {
          expBtn.addEventListener('click', () => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(AppConfig, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute("href", dataStr);
            dlAnchor.setAttribute("download", `restaura_phone_backup_${new Date().toISOString().slice(0, 10)}.json`);
            dlAnchor.click();
          });
        }

        const importInput = document.getElementById('adminImportFile');
        if (importInput) {
          importInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
              try {
                const imported = JSON.parse(event.target.result);
                if (imported.units && imported.brandName) {
                  AppConfig = Object.assign({}, DEFAULT_CONFIG, imported);
                  saveConfig(AppConfig);
                  updateDomTexts();
                  alert("Backup importado e aplicado com sucesso!");
                  renderAdminTab('security');
                } else {
                  alert("Arquivo de backup inválido.");
                }
              } catch (err) {
                alert("Erro ao ler arquivo de backup: " + err.message);
              }
            };
            reader.readAsText(file);
          });
        }

        const resetBtn = document.getElementById('adminResetBtn');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            if (confirm("Tem certeza que deseja restaurar as configurações padrão de fábrica da Restaura Phone?")) {
              localStorage.removeItem('restaura_config_v1');
              AppConfig = Object.assign({}, DEFAULT_CONFIG);
              alert("Configurações restauradas com sucesso!");
              location.reload();
            }
          });
        }

        const logoutBtn = document.getElementById('adminLogoutBtn');
        if (logoutBtn) {
          logoutBtn.addEventListener('click', async () => {
            await encerrarSessaoAdmin('');
            closeAdminModal();
          });
        }

        const testBtn = document.getElementById('adminTestSupabaseBtn');
        if (testBtn) {
          testBtn.addEventListener('click', async () => {
            const url = (document.getElementById('admin_supabase_url')?.value || '').trim();
            const key = (document.getElementById('admin_supabase_key')?.value || '').trim();
            if (!url || !key) {
              alert("Por favor, preencha a URL e a Chave Anon antes de testar.");
              return;
            }
            if (!window.supabase) {
              alert("SDK do Supabase ainda carregando. Aguarde 2 segundos e tente novamente.");
              return;
            }
            testBtn.textContent = "Testando conexão...";
            try {
              const testClient = window.supabase.createClient(url, key);
              const { data, error } = await testClient.from('site_config').select('id').limit(1);
              if (error) {
                alert(`Conexão com o projeto efetuada, mas houve aviso na tabela: ${error.message}\n(Verifique se executou o script SQL das tabelas no Supabase)`);
              } else {
                alert("Conexão com o Supabase estabelecida com sucesso! 🚀");
              }
            } catch(e) {
              alert("Falha ao conectar com o Supabase: " + e.message);
            } finally {
              testBtn.textContent = "⚡ Testar Conexão Supabase";
            }
          });
        }

        const sqlToggle = document.getElementById('adminToggleSqlBtn');
        const sqlBox = document.getElementById('adminSqlBox');
        if (sqlToggle && sqlBox) {
          sqlToggle.addEventListener('click', () => {
            sqlBox.style.display = sqlBox.style.display === 'none' ? 'block' : 'none';
          });
        }
      }, 100);
    }
  }

  // =========================================================
  // MÉTRICAS DO QUIZ (funil etapa por etapa, lido da tabela quiz_eventos)
  // =========================================================
  const QuizMetricsState = { funil: 'conserto', periodo: '7', de: '', ate: '', origem: '', rows: null, carregadoEm: '', erro: '' };

  function quizMetricsRange() {
    const st = QuizMetricsState;
    const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
    const today = startOfDay(new Date());
    if (st.periodo === 'custom') {
      const de = st.de ? new Date(st.de + 'T00:00:00') : new Date(today.getTime() - 6 * 864e5);
      const ate = st.ate ? new Date(st.ate + 'T00:00:00') : today;
      return { from: de, to: new Date(ate.getTime() + 864e5) };
    }
    const days = parseInt(st.periodo, 10) || 7;
    return { from: new Date(today.getTime() - (days - 1) * 864e5), to: new Date(today.getTime() + 864e5) };
  }

  async function loadQuizMetrics() {
    const st = QuizMetricsState;
    st.rows = null; st.erro = '';
    if (!supabaseClient) { st.erro = 'Sem conexão com o Supabase.'; st.rows = []; return; }
    const { from, to } = quizMetricsRange();
    const all = [];
    const pageSize = 1000;
    for (let page = 0; page < 50; page++) {
      const { data, error } = await supabaseClient.from('quiz_eventos')
        .select('sessao,funil,tipo,etapa,numero,origem,created_at')
        .gte('created_at', from.toISOString())
        .lt('created_at', to.toISOString())
        .order('id', { ascending: true })
        .range(page * pageSize, page * pageSize + pageSize - 1);
      if (error) {
        st.erro = /quiz_eventos|relation|schema cache|PGRST205|42P01/i.test(`${error.code} ${error.message}`)
          ? 'A tabela de métricas ainda não existe no Supabase. Rode o arquivo supabase/funil-quiz.sql no SQL Editor.'
          : `Erro ao carregar: ${error.message}`;
        break;
      }
      all.push(...(data || []));
      if (!data || data.length < pageSize) break;
    }
    st.rows = all;
    st.carregadoEm = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  // Junta os eventos por visita (cada vez que alguém abriu o quiz)
  function summarizeQuizSessions(rows, funil, origem) {
    const sessions = new Map();
    rows.forEach(r => {
      if (r.funil !== funil) return;
      if (origem && (r.origem || 'Direto') !== origem) return;
      let s = sessions.get(r.sessao);
      if (!s) { s = { origem: r.origem || 'Direto', steps: new Map(), maxNum: 0, last: null, lastNum: 0, concluiu: false, whatsapp: false }; sessions.set(r.sessao, s); }
      if (r.tipo === 'etapa' && r.etapa) {
        const n = r.numero || 1;
        s.steps.set(r.etapa, Math.max(s.steps.get(r.etapa) || 0, n));
        if (n >= s.lastNum) { s.lastNum = n; s.last = r.etapa; }
        s.maxNum = Math.max(s.maxNum, n);
      } else if (r.tipo === 'concluido') s.concluiu = true;
      else if (r.tipo === 'whatsapp') { s.whatsapp = true; s.concluiu = true; }
    });
    return [...sessions.values()];
  }

  function quizStepTitle(funil, id) {
    const step = getFunnelSteps(funil === 'compra' ? 'buy' : 'repair').find(s => s.id === id);
    return step ? step.title : id;
  }

  function pct(a, b) { return b ? Math.round((a / b) * 1000) / 10 : 0; }

  function renderQuizMetricsTab(body) {
    const st = QuizMetricsState;
    if (st.rows === null && !st.loading) {
      st.loading = true;
      body.innerHTML = `<p style="padding: 30px; text-align: center; color: var(--ink-muted);">Carregando métricas do quiz...</p>`;
      loadQuizMetrics().finally(() => { st.loading = false; if (activeAdminTab === 'metrics') renderQuizMetricsTab(document.getElementById('adminBody')); });
      return;
    }
    if (st.loading) return;

    const rows = st.rows || [];
    const origens = [...new Set(rows.map(r => r.origem || 'Direto'))].sort();
    const sessions = summarizeQuizSessions(rows, st.funil, st.origem);
    const abriram = sessions.length;
    const concluiram = sessions.filter(s => s.concluiu).length;
    const whats = sessions.filter(s => s.whatsapp).length;

    // Etapa por posição: quantas visitas chegaram na 1ª, 2ª, 3ª pergunta...
    const maxNum = sessions.reduce((m, s) => Math.max(m, s.maxNum), 0);
    const porPosicao = [];
    for (let n = 1; n <= maxNum; n++) {
      const chegaram = sessions.filter(s => s.maxNum >= n || s.concluiu).length;
      const nomes = new Map();
      sessions.forEach(s => s.steps.forEach((num, id) => { if (num === n) nomes.set(id, (nomes.get(id) || 0) + 1); }));
      porPosicao.push({ n, chegaram, nomes: [...nomes.entries()].sort((a, b) => b[1] - a[1]) });
    }

    // Onde as pessoas saem: última etapa vista por quem não terminou o quiz
    const porEtapa = new Map();
    sessions.forEach(s => {
      s.steps.forEach((num, id) => {
        const e = porEtapa.get(id) || { id, viram: 0, sairam: 0, pos: 0 };
        e.viram++; e.pos += num;
        porEtapa.set(id, e);
      });
      if (!s.concluiu && s.last) porEtapa.get(s.last).sairam++;
    });
    const saidas = [...porEtapa.values()].filter(e => e.sairam > 0).sort((a, b) => b.sairam - a.sairam);

    // Comparação por origem (ignora o filtro de origem)
    const porOrigem = new Map();
    summarizeQuizSessions(rows, st.funil, '').forEach(s => {
      const o = porOrigem.get(s.origem) || { origem: s.origem, abriram: 0, concluiram: 0, whats: 0 };
      o.abriram++; if (s.concluiu) o.concluiram++; if (s.whatsapp) o.whats++;
      porOrigem.set(s.origem, o);
    });
    const origemRows = [...porOrigem.values()].sort((a, b) => b.abriram - a.abriram);

    const bar = (value, total, color) => `<div class="qm-bar"><span style="width: ${Math.max(total ? (value / total) * 100 : 0, value ? 2 : 0)}%; background: ${color};"></span></div>`;
    const funilBtn = (id, label) => `<button type="button" class="funnel-subtab-btn ${st.funil === id ? 'active' : ''}" data-qm-funil="${id}">${label}</button>`;
    const periodos = [['1', 'Hoje'], ['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias'], ['custom', 'Escolher datas']];

    let funilHtml = '';
    let prev = abriram;
    porPosicao.forEach(p => {
      const perdeu = prev - p.chegaram;
      const nomes = p.nomes.slice(0, 4).map(([id, c]) => `${escapeHtml(quizStepTitle(st.funil, id))}${p.nomes.length > 1 ? ` <span class="qm-muted">(${c})</span>` : ''}`).join(' · ');
      funilHtml += `
        <div class="qm-row">
          <div class="qm-row-head">
            <strong>Pergunta ${p.n}</strong>
            <span>${p.chegaram} <span class="qm-muted">(${pct(p.chegaram, abriram)}%)</span>${p.n > 1 && perdeu > 0 ? ` <span class="qm-drop">−${perdeu} saíram (${pct(perdeu, prev)}%)</span>` : ''}</span>
          </div>
          ${bar(p.chegaram, abriram, 'var(--apple-blue)')}
          <div class="qm-step-names">${nomes}</div>
        </div>`;
      prev = p.chegaram;
    });
    const perdeuFim = prev - concluiram;
    funilHtml += `
      <div class="qm-row">
        <div class="qm-row-head"><strong>Terminou o quiz (viu o resumo)</strong>
          <span>${concluiram} <span class="qm-muted">(${pct(concluiram, abriram)}%)</span>${perdeuFim > 0 ? ` <span class="qm-drop">−${perdeuFim} saíram (${pct(perdeuFim, prev)}%)</span>` : ''}</span></div>
        ${bar(concluiram, abriram, '#7c3aed')}
      </div>
      <div class="qm-row">
        <div class="qm-row-head"><strong>Clicou em "Enviar no WhatsApp"</strong>
          <span>${whats} <span class="qm-muted">(${pct(whats, abriram)}%)</span>${concluiram - whats > 0 ? ` <span class="qm-drop">−${concluiram - whats} não enviaram (${pct(concluiram - whats, concluiram)}%)</span>` : ''}</span></div>
        ${bar(whats, abriram, '#16a34a')}
      </div>`;

    body.innerHTML = `
      <h4 style="margin-bottom: 6px; font-weight: 800; display: flex; align-items: center; gap: 8px;">${Icons.sparkles} Métricas do Quiz</h4>
      <p style="font-size: 0.84rem; color: var(--ink-secondary); margin-bottom: 14px;">Quantas pessoas chegam em cada pergunta e onde elas desistem. Cada vez que alguém abre o quiz conta como uma visita.</p>

      <div class="qm-filters">
        <div style="display: flex; gap: 6px;">${funilBtn('conserto', 'Conserto')}${funilBtn('compra', 'Compra')}</div>
        <select class="admin-input" id="qm_periodo" style="width: auto;">
          ${periodos.map(([v, l]) => `<option value="${v}" ${st.periodo === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        ${st.periodo === 'custom' ? `
          <input type="date" class="admin-input" id="qm_de" value="${st.de}" style="width: auto;">
          <input type="date" class="admin-input" id="qm_ate" value="${st.ate}" style="width: auto;">` : ''}
        <select class="admin-input" id="qm_origem" style="width: auto;">
          <option value="">Todas as origens</option>
          ${origens.map(o => `<option value="${escapeHtml(o)}" ${st.origem === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-outline" id="qm_reload" style="min-height: 38px; padding: 0 14px; font-size: 0.85rem;">Atualizar</button>
      </div>

      ${st.erro ? `<div class="qm-alert">${escapeHtml(st.erro)}</div>` : ''}

      <div class="qm-kpis">
        <div class="qm-kpi"><span>Abriram o quiz</span><strong>${abriram}</strong></div>
        <div class="qm-kpi"><span>Terminaram</span><strong>${concluiram}</strong><em>${pct(concluiram, abriram)}% de quem abriu</em></div>
        <div class="qm-kpi"><span>Clicaram no WhatsApp</span><strong>${whats}</strong><em>${pct(whats, abriram)}% de quem abriu</em></div>
      </div>

      ${abriram === 0 ? `<p style="padding: 20px; text-align: center; color: var(--ink-muted);">${st.erro ? '' : 'Nenhuma visita no quiz nesse período.'}</p>` : `
        <h5 class="qm-section">Etapa por etapa</h5>
        <p class="qm-hint">O caminho muda conforme a resposta (ex.: iPhone ou Samsung), por isso cada linha mostra as perguntas que caíram naquela posição.</p>
        ${funilHtml}

        <h5 class="qm-section">Onde as pessoas desistem</h5>
        ${saidas.length ? `
          <table class="qm-table">
            <thead><tr><th>Última pergunta que viu</th><th>Viram</th><th>Saíram aqui</th><th>% que saiu</th></tr></thead>
            <tbody>${saidas.map(e => `<tr><td>${escapeHtml(quizStepTitle(st.funil, e.id))}</td><td>${e.viram}</td><td>${e.sairam}</td><td><strong>${pct(e.sairam, e.viram)}%</strong></td></tr>`).join('')}</tbody>
          </table>` : '<p class="qm-hint">Ninguém desistiu no meio do quiz nesse período.</p>'}

        <h5 class="qm-section">Por origem</h5>
        <table class="qm-table">
          <thead><tr><th>Origem</th><th>Abriram</th><th>Terminaram</th><th>WhatsApp</th><th>% WhatsApp</th></tr></thead>
          <tbody>${origemRows.map(o => `<tr><td>${escapeHtml(o.origem)}</td><td>${o.abriram}</td><td>${o.concluiram}</td><td>${o.whats}</td><td><strong>${pct(o.whats, o.abriram)}%</strong></td></tr>`).join('')}</tbody>
        </table>
      `}
      <p class="qm-hint" style="margin-top: 14px;">${rows.length} eventos carregados${st.carregadoEm ? ` às ${st.carregadoEm}` : ''}. Os dados começam a contar a partir de quando a tabela foi criada no Supabase.</p>
    `;

    body.querySelectorAll('[data-qm-funil]').forEach(btn => btn.addEventListener('click', () => {
      st.funil = btn.getAttribute('data-qm-funil');
      renderQuizMetricsTab(body);
    }));
    const reload = () => { st.rows = null; renderQuizMetricsTab(body); };
    const per = document.getElementById('qm_periodo');
    if (per) per.addEventListener('change', () => {
      st.periodo = per.value;
      if (st.periodo === 'custom') {
        const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
        if (!st.ate) st.ate = iso(new Date());
        if (!st.de) st.de = iso(new Date(Date.now() - 6 * 864e5));
      }
      reload();
    });
    ['qm_de', 'qm_ate'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', () => { st[id === 'qm_de' ? 'de' : 'ate'] = el.value; reload(); });
    });
    const org = document.getElementById('qm_origem');
    if (org) org.addEventListener('change', () => { st.origem = org.value; renderQuizMetricsTab(body); });
    const rl = document.getElementById('qm_reload');
    if (rl) rl.addEventListener('click', reload);
  }

  function syncFunnelFromInputs() {
    if (activeAdminTab !== 'funnel' || activeFunnelView !== 'editor') return;
    const mode = activeFunnelMode || 'buy';
    const steps = getFunnelSteps(mode);

    steps.forEach((step, sIdx) => {
      const idEl = document.getElementById(`fn_step_id_${sIdx}`);
      if (idEl && idEl.value.trim()) step.id = idEl.value.trim().replace(/\s+/g, '_');
      const titleEl = document.getElementById(`fn_step_title_${sIdx}`);
      if (titleEl && titleEl.value.trim()) step.title = titleEl.value.trim();
      const subEl = document.getElementById(`fn_step_sub_${sIdx}`);
      if (subEl) step.subtitle = subEl.value.trim();

      (step.options || []).forEach((opt, oIdx) => {
        const labelEl = document.getElementById(`fn_opt_label_${sIdx}_${oIdx}`);
        if (labelEl && labelEl.value.trim()) opt.label = labelEl.value.trim();
        const optSubEl = document.getElementById(`fn_opt_sub_${sIdx}_${oIdx}`);
        if (optSubEl) opt.sub = optSubEl.value.trim();
        const iconEl = document.getElementById(`fn_opt_icon_${sIdx}_${oIdx}`);
        if (iconEl) opt.icon = iconEl.value;
        const nextEl = document.getElementById(`fn_opt_next_${sIdx}_${oIdx}`);
        if (nextEl) opt.nextStep = nextEl.value;
      });
    });

    AppConfig.funnels = AppConfig.funnels || {};
    AppConfig.funnels[mode] = steps;
  }

  async function saveAdminChanges() {
    // 1. Coleta dados de Lojas
    const slWa = document.getElementById('admin_sl_wa');
    if (slWa) AppConfig.units.santaLuzia.whatsapp = slWa.value.replace(/\D/g, '');
    const slPhone = document.getElementById('admin_sl_phone');
    if (slPhone) AppConfig.units.santaLuzia.phone = slPhone.value;
    const slAddr = document.getElementById('admin_sl_addr');
    if (slAddr) AppConfig.units.santaLuzia.address = slAddr.value;
    const slHours = document.getElementById('admin_sl_hours');
    if (slHours) AppConfig.units.santaLuzia.hours = slHours.value;

    const veWa = document.getElementById('admin_ve_wa');
    if (veWa) AppConfig.units.vilaEulalia.whatsapp = veWa.value.replace(/\D/g, '');
    const vePhone = document.getElementById('admin_ve_phone');
    if (vePhone) AppConfig.units.vilaEulalia.phone = vePhone.value;
    const veAddr = document.getElementById('admin_ve_addr');
    if (veAddr) AppConfig.units.vilaEulalia.address = veAddr.value;
    const veHours = document.getElementById('admin_ve_hours');
    if (veHours) AppConfig.units.vilaEulalia.hours = veHours.value;

    // 2. Coleta dados de Avisos, Marquee & Banners
    AppConfig.announcements = AppConfig.announcements || {};
    const heroBadge = document.getElementById('admin_hero_badge');
    if (heroBadge) AppConfig.announcements.heroBadge = heroBadge.value.trim();
    const marqueeText = document.getElementById('admin_marquee_text');
    if (marqueeText) AppConfig.announcements.marqueeText = marqueeText.value.trim();

    // Imagens dos Banners
    AppConfig.images = AppConfig.images || {};
    const heroImgEl = document.getElementById('admin_hero_img_url');
    if (heroImgEl && heroImgEl.value.trim()) AppConfig.images.heroBanner = heroImgEl.value.trim();
    const tradeinImgEl = document.getElementById('admin_tradein_img_url');
    if (tradeinImgEl && tradeinImgEl.value.trim()) AppConfig.images.tradeinBanner = tradeinImgEl.value.trim();

    // 3. Coleta dados de Produtos do Catálogo
    syncProductsFromInputs();

    // 4. Coleta dados de Tracking
    const pixelId = document.getElementById('admin_pixel_id');
    if (pixelId) AppConfig.tracking.metaPixelId = pixelId.value.trim();
    const gtagId = document.getElementById('admin_gtag_id');
    if (gtagId) AppConfig.tracking.googleTagId = gtagId.value.trim();
    [['admin_gads_id', 'googleAdsId'], ['admin_gads_conv_compra', 'googleAdsConvCompra'], ['admin_gads_conv_conserto', 'googleAdsConvConserto'], ['admin_gads_conv_geral', 'googleAdsConvWhatsapp']].forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) AppConfig.tracking[key] = el.value.trim();
    });

    // 6. Coleta dados do Funil
    syncFunnelFromInputs();

    // 7. Coleta credenciais do Supabase
    const spUrlEl = document.getElementById('admin_supabase_url');
    const spKeyEl = document.getElementById('admin_supabase_key');
    if (spUrlEl && spKeyEl) {
      AppConfig.supabase = AppConfig.supabase || {};
      AppConfig.supabase.url = spUrlEl.value.trim();
      AppConfig.supabase.anonKey = spKeyEl.value.trim();
      initSupabase();
    }

    // 8. Coleta dados de Prints & Feedbacks
    if (Array.isArray(AppConfig.feedbacks)) {
      AppConfig.feedbacks.forEach((fb, idx) => {
        const capEl = document.getElementById(`admin_fb_caption_${idx}`);
        if (capEl) fb.caption = capEl.value.trim();
      });
    }

    saveConfig(AppConfig);
    const savedOnline = await syncToSupabase(AppConfig);
    renderCatalog();
    renderFeedbacksGallery();
    initTrackingScripts();
    updateDomTexts();
    alert(savedOnline
      ? "Configurações salvas! Já valem para todos os visitantes do site."
      : "Salvo só neste aparelho: o Supabase recusou a gravação. Saia e entre de novo no painel; se continuar, confira se seu e-mail está na tabela admin_emails.");
    closeAdminModal();
  }

  // Atualiza dados no DOM da página caso alterados no admin
  function updateDomTexts() {
    // Unidades
    const slPhoneEl = document.getElementById('dom_sl_phone');
    if (slPhoneEl) slPhoneEl.textContent = AppConfig.units.santaLuzia.phone;
    const slAddrEl = document.getElementById('dom_sl_addr');
    if (slAddrEl) slAddrEl.textContent = AppConfig.units.santaLuzia.address;

    const vePhoneEl = document.getElementById('dom_ve_phone');
    if (vePhoneEl) vePhoneEl.textContent = AppConfig.units.vilaEulalia.phone;
    const veAddrEl = document.getElementById('dom_ve_addr');
    if (veAddrEl) veAddrEl.textContent = AppConfig.units.vilaEulalia.address;

    // Selo Hero
    if (AppConfig.announcements && AppConfig.announcements.heroBadge) {
      const heroBadgeSpan = document.querySelector('.hero-content .chip-apple span:last-child');
      if (heroBadgeSpan) heroBadgeSpan.textContent = AppConfig.announcements.heroBadge;
    }

    // Marquee Ticker
    if (AppConfig.announcements && AppConfig.announcements.marqueeText) {
      const track = document.querySelector('.marquee-track');
      if (track) {
        const items = AppConfig.announcements.marqueeText.split(' • ').map(s => s.trim()).filter(Boolean);
        if (items.length) {
          const doubleItems = items.concat(items);
          track.innerHTML = doubleItems.map(txt => `<span class="marquee-item"><span class="dot"></span>${txt}</span>`).join('');
        }
      }
    }

    // Imagens dos Banners
    if (AppConfig.images) {
      if (AppConfig.images.heroBanner) {
        const heroImg = document.getElementById('dom_hero_img');
        if (heroImg) heroImg.src = AppConfig.images.heroBanner;
      }
      if (AppConfig.images.tradeinBanner) {
        const tradeinImg = document.getElementById('dom_tradein_img');
        if (tradeinImg) tradeinImg.src = AppConfig.images.tradeinBanner;
      }
    }

    // Re-renderiza a vitrine de produtos e galeria de feedbacks
    renderCatalog('all');
    renderFeedbacksGallery();
  }

  // =========================================================
  // 9. INICIALIZAÇÃO GERAL DO SITE & LISTENERS
  // =========================================================
  document.addEventListener('DOMContentLoaded', () => {
    initTrackingScripts();
    renderCatalog('all');
    renderFeedbacksGallery();
    setupLightboxEvents();
    updateDomTexts();

    // Scroll effect navbar
    const siteHeader = document.querySelector('.site-header');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 30) {
        siteHeader?.classList.add('scrolled');
      } else {
        siteHeader?.classList.remove('scrolled');
      }
    });

    // Mobile nav toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileDropdown = document.getElementById('mobileDropdown');
    if (mobileBtn && mobileDropdown) {
      mobileBtn.addEventListener('click', () => {
        mobileBtn.classList.toggle('open');
        mobileDropdown.classList.toggle('open');
      });
      mobileDropdown.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          mobileBtn.classList.remove('open');
          mobileDropdown.classList.remove('open');
        });
      });
    }

    // Botões que abrem o Quiz de Compra
    document.querySelectorAll('.open-buy-quiz').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openQuiz('buy');
      });
    });

    // Botões que abrem o Quiz de Manutenção
    document.querySelectorAll('.open-repair-quiz').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openQuiz('repair');
      });
    });

    resendPendingServerLead();

    // Botões de WhatsApp direto (lojas, barra fixa): passam pelo rastreamento
    document.querySelectorAll('.js-wa').forEach(el => {
      el.addEventListener('click', () => {
        // Só troca o endereço e deixa o toque seguir como um link normal
        el.removeAttribute('target');
        el.href = trackedWhatsappUrl({
          unitKey: el.dataset.unit || 'vilaEulalia',
          text: el.dataset.text,
          funil: el.dataset.funil || 'geral',
          canal: el.dataset.canal || 'site'
        });
      });
    });

    // Barra fixa do celular: aparece depois que os botões do topo saem da tela
    const stickyBar = document.getElementById('stickyCta');
    const heroCtas = document.querySelector('.hero-ctas');
    if (stickyBar && heroCtas && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        stickyBar.classList.toggle('visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
      }).observe(heroCtas);
    }

    // Link de anúncio com ?quiz=conserto ou ?quiz=compra abre o quiz direto
    const quizParam = (new URLSearchParams(window.location.search).get('quiz') || '').toLowerCase();
    if (/^(conserto|manutencao|repair)$/.test(quizParam)) setTimeout(() => openQuiz('repair'), 300);
    else if (/^(compra|comprar|buy)$/.test(quizParam)) setTimeout(() => openQuiz('buy'), 300);

    // Fechar Quiz
    const quizCloseBtn = document.getElementById('quizCloseBtn');
    if (quizCloseBtn) quizCloseBtn.addEventListener('click', closeQuiz);

    const quizOverlay = document.getElementById('quizOverlay');
    if (quizOverlay) {
      quizOverlay.addEventListener('click', (e) => {
        if (e.target === quizOverlay) closeQuiz();
      });
    }

    // Filtros de produtos
    document.querySelectorAll('.catalog-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.catalog-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.getAttribute('data-filter') || 'all';
        renderCatalog(filter);
      });
    });

    // Botão de Admin no Rodapé
    const adminBtn = document.getElementById('adminOpenBtn');
    if (adminBtn) adminBtn.addEventListener('click', openAdminModal);

    const adminCloseBtn = document.getElementById('adminCloseBtn');
    if (adminCloseBtn) adminCloseBtn.addEventListener('click', closeAdminModal);

    const adminSaveBtn = document.getElementById('adminSaveBtn');
    if (adminSaveBtn) adminSaveBtn.addEventListener('click', saveAdminChanges);

    document.querySelectorAll('.admin-nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const t = tab.getAttribute('data-tab');
        renderAdminTab(t);
      });
    });

    // Banner de Cookies LGPD
    const cookieBanner = document.getElementById('cookieBanner');
    const cookieAcceptBtn = document.getElementById('cookieAcceptBtn');
    if (cookieBanner && !localStorage.getItem('restaura_cookies_accepted')) {
      setTimeout(() => cookieBanner.classList.add('active'), 1200);
    }
    if (cookieAcceptBtn) {
      cookieAcceptBtn.addEventListener('click', () => {
        localStorage.setItem('restaura_cookies_accepted', 'true');
        cookieBanner?.classList.remove('active');
      });
    }

    // Tecla de atalho para admin (Ctrl + Shift + A)
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        openAdminModal();
      }
    });

    // Inicialização do Supabase & Sincronização em Nuvem
    initSupabase();
    setTimeout(() => syncFromSupabase(), 1500);

    // Rota por hash #admin
    if (window.location.hash === '#admin') {
      openAdminModal();
    }
  });

})();
