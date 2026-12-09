/*
 * Configuração da LP — Fátima Costa Advocacia
 * ------------------------------------------------------------
 * Tudo o que depende de dados da cliente ou de integrações fica aqui.
 * Campos vazios = recurso desligado (nada é simulado).
 */
window.LP_CONFIG = {
  // WhatsApp da Dra. Fátima, só números, com DDI 55 + DDD. Ex.: "5586999999999"
  whatsappNumber: "558694973182",
  whatsappMessage: "Olá! Vim do google e quero falar com um advogado especialista.",

  // Tempo de espera na rota /redirect antes de abrir o WhatsApp (ms)
  redirectDelayMs: 3000,

  // Dados profissionais (aparecem na página quando preenchidos)
  oab: "",              // Ex.: "OAB/PI 00.000"
  email: "",            // Ex.: "contato@dominio.com.br"
  fotoAdvogada: "",     // Ex.: "assets/img/dra-fatima-costa.webp"

  // Registro de visitas e leads no Supabase "ADS BR CLIENTES" (tabelas lp_visits / lp_leads, multi-tenant por "site").
  // Painel: /dashboard (login Admin). A chave anon só consegue INSERIR; leitura exige login (RLS + lp_acessos).
  leads: {
    provider: "supabase",
    site: "fatima-costa",
    supabaseUrl: "https://qxhnjzyhtllmtdrcyygi.supabase.co",
    supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4aG5qenlodGxsbXRkcmN5eWdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMzczNjgsImV4cCI6MjA5NzgxMzM2OH0.DWf4I_x9F--H7ZZHUt_n4V3B__Nlsf1jNZdUV0vNBLU",
    webhookUrl: "",
    timeoutMs: 4000
  },

  // Rastreamento (carrega só quando o ID estiver preenchido)
  tracking: {
    metaPixelId: "",          // Ex.: "123456789012345"
    googleAdsId: "",          // Ex.: "AW-123456789"
    googleAdsLeadLabel: ""    // rótulo da conversão de lead, ex.: "AbCdEfGh123"
  }
};
