import type { Project } from "./schema";

/**
 * Projetos. Regras:
 * - Nada de números, métricas ou depoimentos inventados: arrays/strings vazios escondem a seção.
 * - liveUrl do app vazio: app em agenda.pauloesonely.com ainda fechado para visitantes (Victor, 2026-11-28). Recolocar quando abrir.
 */
export const projects: Project[] = [
  {
    id: "booking",
    slug: { pt: "agendamento-barbearia", en: "barbershop-booking" },
    title: { pt: "Sistema de agendamento e gestão", en: "Booking & management system" },
    client: "Barbearia Paulo e Sonely",
    status: { pt: "Lançamento em breve · cliente real", en: "Launching soon · real client" },
    statusKind: "final",
    period: { pt: "Out 2026 – atual", en: "Oct 2026 – present" },
    summary: {
      pt: "Clientes reservam sozinhos, a qualquer hora, e a equipe gerencia a agenda num painel com os dados protegidos.",
      en: "Customers book on their own, any time, and the staff run the schedule from a dashboard with protected data.",
    },
    role: { pt: "Design, arquitetura, desenvolvimento e deploy", en: "Design, architecture, development and deployment" },
    highlights: [
      {
        pt: "Painéis do barbeiro e do administrador, e link para o cliente remarcar ou cancelar",
        en: "Barber and admin dashboards, plus a link for customers to reschedule or cancel",
      },
      {
        pt: "Autenticação com MFA, acesso por papel, Cloudflare Turnstile e privacidade alinhada à LGPD",
        en: "MFA, role-based access, Cloudflare Turnstile and privacy aligned with Brazil's LGPD",
      },
      {
        pt: "Backup diário criptografado com GitHub Actions e testes de banco e de segurança",
        en: "Daily encrypted backups with GitHub Actions, plus database and security tests",
      },
    ],
    stack: ["TypeScript", "React", "TanStack Start", "Supabase", "Zod", "Vitest", "Cloudflare Workers"],
    liveUrl: "",
    repoUrl: "",
    device: "phone",
    problem: {
      pt: "A barbearia precisava que clientes marcassem horário sozinhos, a qualquer hora, sem depender de mensagens. Ao mesmo tempo, o sistema guarda nome e telefone de pessoas reais, então segurança e privacidade não podiam ser detalhe: cada barbeiro vê só o que precisa, robôs não podem lotar a agenda e os dados precisam sobreviver a qualquer falha.",
      en: "The shop needed customers to book on their own, at any hour, without back-and-forth messages. The system also stores real people's names and phone numbers, so security and privacy couldn't be an afterthought: each barber sees only what they need, bots can't flood the calendar, and data has to survive any failure.",
    },
    decisions: [
      {
        title: { pt: "O servidor decide, o navegador só pede", en: "The server decides, the browser only asks" },
        why: {
          pt: "Preço, duração e disponibilidade são calculados no banco. Uma Edge Function valida cada pedido com Zod e só então chama funções do PostgreSQL. Assim ninguém agenda de graça ou fora do horário editando a requisição.",
          en: "Price, duration and availability are computed in the database. An Edge Function validates every request with Zod before calling PostgreSQL functions, so nobody can book for free or out of hours by editing the request.",
        },
      },
      {
        title: { pt: "Sem horário duplicado, nem com acesso simultâneo", en: "No double booking, even under concurrency" },
        why: {
          pt: "Uma restrição de exclusão (btree_gist) no PostgreSQL impede dois agendamentos sobrepostos para o mesmo profissional. A regra mora no banco, então vale mesmo se dois clientes clicarem no mesmo segundo.",
          en: "A PostgreSQL exclusion constraint (btree_gist) prevents overlapping bookings for the same barber. The rule lives in the database, so it holds even if two customers click in the same second.",
        },
      },
      {
        title: { pt: "RLS e MFA para quem vê dados", en: "RLS and MFA for anyone who sees data" },
        why: {
          pt: "Row Level Security em todas as tabelas e acesso por papel. Dono e gerente só leem dados com sessão MFA (aal2): uma senha vazada não basta.",
          en: "Row Level Security on every table plus role-based access. Owners and managers can only read data with an MFA session (aal2): a leaked password isn't enough.",
        },
      },
      {
        title: { pt: "Pronto para várias barbearias", en: "Built for many barbershops" },
        why: {
          pt: "O banco é multi-barbearia desde o início: toda tabela guarda a barbearia dona do registro e as chaves estrangeiras são compostas com ela. Assim um registro nunca aponta para dado de outra barbearia, e o RLS isola cada uma.",
          en: "The database is multi-tenant from day one: every table stores the shop that owns the row, and foreign keys include it. A row can never point at another shop's data, and RLS keeps each shop isolated.",
        },
      },
      {
        title: { pt: "Anti-robô e limite de tentativas", en: "Bot protection and rate limiting" },
        why: {
          pt: "Cloudflare Turnstile ao criar e remarcar, e limite de tentativas por IP e por telefone. O IP é guardado só como hash, nunca em claro.",
          en: "Cloudflare Turnstile on create and reschedule, plus rate limits per IP and per phone. IPs are stored only as hashes, never in plain text.",
        },
      },
      {
        title: { pt: "Link de gerenciar sem login", en: "A manage link without a login" },
        why: {
          pt: "O cliente remarca ou cancela por um link com token aleatório. O banco guarda só o hash SHA-256 do token, então um vazamento do banco não entrega os links.",
          en: "Customers reschedule or cancel through a link with a random token. The database stores only its SHA-256 hash, so a database leak doesn't expose the links.",
        },
      },
      {
        title: { pt: "Backup diário criptografado", en: "Daily encrypted backup" },
        why: {
          pt: "Um workflow do GitHub Actions exporta e criptografa o banco todos os dias, e testes automatizados cobrem regras de banco e de segurança.",
          en: "A GitHub Actions workflow exports and encrypts the database every day, and automated tests cover database and security rules.",
        },
      },
    ],
    challenges: [],
    metrics: [],
    testimonial: { quote: { pt: "", en: "" }, author: "", role: { pt: "", en: "" } },
    gallery: [],
    diagram: {
      nodes: [
        { id: "client", label: "Cliente", sub: { pt: "navegador ou celular", en: "browser or phone" }, detail: { pt: "Escolhe serviço, profissional e horário. Nunca envia preço nem duração.", en: "Picks service, barber and time. Never sends price or duration." }, x: 80, y: 90 },
        { id: "turnstile", label: "Turnstile", sub: { pt: "anti-robô", en: "bot check" }, detail: { pt: "Cloudflare Turnstile gera um token que a Edge Function confere no servidor ao criar e remarcar.", en: "Cloudflare Turnstile issues a token that the Edge Function verifies server-side on create and reschedule." }, x: 80, y: 250 },
        { id: "workers", label: "Cloudflare Workers", sub: { pt: "TanStack Start · SSR", en: "TanStack Start · SSR" }, detail: { pt: "Renderiza as páginas no servidor, perto do usuário.", en: "Renders pages on the server, close to the user." }, x: 300, y: 90 },
        { id: "panels", label: "Painéis", sub: { pt: "barbeiro e admin", en: "barber & admin" }, detail: { pt: "Agenda e gestão. Cada papel enxerga só o que precisa.", en: "Calendar and management. Each role sees only what it needs." }, x: 300, y: 330 },
        { id: "edge", label: "Edge Function", sub: { pt: "Zod · limite por IP", en: "Zod · rate limit" }, detail: { pt: "Valida o pedido com Zod, limita tentativas por IP e telefone, confere o Turnstile e chama o banco com a service role.", en: "Validates with Zod, rate-limits by IP and phone, checks Turnstile and calls the database with the service role." }, x: 520, y: 170 },
        { id: "auth", label: "Supabase Auth", sub: { pt: "MFA · aal2", en: "MFA · aal2" }, detail: { pt: "Login da equipe. Dono e gerente precisam de MFA para ler dados.", en: "Staff login. Owners and managers need MFA to read data." }, x: 520, y: 330 },
        { id: "db", label: "PostgreSQL", sub: { pt: "RLS · btree_gist", en: "RLS · btree_gist" }, detail: { pt: "RLS em todas as tabelas e restrição de exclusão contra horários sobrepostos.", en: "RLS on every table and an exclusion constraint against overlapping slots." }, x: 720, y: 250 },
        { id: "actions", label: "GitHub Actions", sub: { pt: "agendado · diário", en: "scheduled · daily" }, detail: { pt: "Roda todo dia e exporta o banco.", en: "Runs daily and exports the database." }, x: 720, y: 60 },
        { id: "backup", label: "Backup", sub: { pt: "criptografado", en: "encrypted" }, detail: { pt: "Cópia diária criptografada, guardada fora do banco.", en: "Daily encrypted copy, stored outside the database." }, x: 720, y: 400 },
      ],
      edges: [
        ["client", "workers"],
        ["client", "turnstile"],
        ["turnstile", "edge"],
        ["workers", "edge"],
        ["edge", "db"],
        ["workers", "panels"],
        ["panels", "auth"],
        ["auth", "db"],
        ["actions", "db"],
        ["db", "backup"],
      ],
      flows: [
        { id: "booking", label: { pt: "Fluxo do cliente", en: "Customer flow" }, nodes: ["client", "workers", "turnstile", "edge", "db"] },
        { id: "security", label: { pt: "Autenticação e segurança", en: "Auth & security" }, nodes: ["panels", "auth", "db", "turnstile", "edge"] },
        { id: "backup", label: { pt: "Rotina de backup", en: "Backup routine" }, nodes: ["actions", "db", "backup"] },
      ],
    },
  },
  {
    id: "website",
    slug: { pt: "site-barbearia", en: "barbershop-website" },
    title: { pt: "Vitrine digital e captação", en: "Digital storefront" },
    client: "Barbearia Paulo e Sonely",
    status: { pt: "No ar · cliente real", en: "Live · real client" },
    statusKind: "live",
    period: { pt: "Out 2026 – atual", en: "Oct 2026 – present" },
    summary: {
      pt: "A vitrine da barbearia: personalidade na tela, rápida no 4G e a um toque do WhatsApp.",
      en: "The shop's storefront: full of personality, fast on 4G and one tap from WhatsApp.",
    },
    role: { pt: "Design, código e animações", en: "Design, code and animation" },
    highlights: [
      {
        pt: "Narrativa no scroll, catálogo por barbeiro, galeria e agendamento pelo WhatsApp",
        en: "Scroll storytelling, per-barber catalog, gallery and WhatsApp booking",
      },
      {
        pt: "Renderização no servidor (SSR) e imagens WebP responsivas para carregar rápido no celular",
        en: "Server-side rendering (SSR) and responsive WebP images for fast mobile loads",
      },
      {
        pt: "Acessível: movimento reduzido e navegação completa por teclado",
        en: "Accessible: reduced motion and full keyboard navigation",
      },
    ],
    stack: ["TypeScript", "React", "TanStack Start", "Tailwind CSS", "GSAP", "Vitest"],
    liveUrl: "https://pauloesonely.com",
    repoUrl: "https://github.com/dev1victorH/site-barbearia",
    device: "browser",
    problem: {
      pt: "Quem procura uma barbearia geralmente está no celular. O site precisava apresentar a barbearia com personalidade, carregar rápido em 4G e levar a pessoa ao agendamento em poucos toques, sem deixar ninguém de fora por causa de animação ou de acessibilidade.",
      en: "People looking for a barbershop are usually on their phones. The site had to present the shop with personality, load fast on 4G and get people to booking in a few taps, without leaving anyone out because of motion or accessibility.",
    },
    decisions: [
      {
        title: { pt: "SSR para aparecer rápido e no Google", en: "SSR to show up fast, and on Google" },
        why: {
          pt: "TanStack Start renderiza no servidor: o conteúdo chega pronto, bom para quem está no 4G e para buscadores.",
          en: "TanStack Start renders on the server: content arrives ready, which helps people on 4G and search engines.",
        },
      },
      {
        title: { pt: "Imagens WebP responsivas", en: "Responsive WebP images" },
        why: {
          pt: "Cada foto existe em três larguras (500, 800 e 1200 px), em WebP, via srcset. O celular baixa só o que vai mostrar.",
          en: "Each photo ships in three widths (500, 800 and 1200 px) as WebP via srcset. Phones download only what they'll display.",
        },
      },
      {
        title: { pt: "Animação que respeita a pessoa", en: "Motion that respects people" },
        why: {
          pt: "A narrativa com GSAP desliga para quem ativa “reduzir movimento”, e todo o site funciona por teclado.",
          en: "The GSAP storytelling turns off for people who enable “reduce motion”, and the whole site works by keyboard.",
        },
      },
      {
        title: { pt: "Conversão direto no WhatsApp", en: "Conversion straight to WhatsApp" },
        why: {
          pt: "O agendamento abre o WhatsApp com a mensagem pronta, o canal que os clientes já usam.",
          en: "Booking opens WhatsApp with a ready message, the channel customers already use.",
        },
      },
    ],
    challenges: [],
    metrics: [],
    testimonial: { quote: { pt: "", en: "" }, author: "", role: { pt: "", en: "" } },
    gallery: [],
    diagram: {
      nodes: [
        { id: "visitor", label: "Visitante", sub: { pt: "celular · 4G", en: "phone · 4G" }, detail: { pt: "Geralmente no celular, às vezes em rede lenta.", en: "Usually on a phone, sometimes on a slow network." }, x: 90, y: 200 },
        { id: "ssr", label: "TanStack Start", sub: { pt: "SSR", en: "SSR" }, detail: { pt: "Entrega o HTML pronto, rápido para pessoas e para buscadores.", en: "Delivers ready HTML, fast for people and search engines." }, x: 300, y: 200 },
        { id: "images", label: "Imagens WebP", sub: { pt: "responsivas", en: "responsive" }, detail: { pt: "Vários tamanhos por foto; o navegador escolhe o menor que serve.", en: "Several sizes per photo; the browser picks the smallest that fits." }, x: 300, y: 60 },
        { id: "motion", label: "GSAP", sub: { pt: "narrativa · movimento reduzido", en: "storytelling · reduced motion" }, detail: { pt: "Cenas no scroll que desligam com “reduzir movimento”.", en: "Scroll scenes that switch off with “reduce motion”." }, x: 300, y: 340 },
        { id: "catalog", label: "Catálogo", sub: { pt: "por barbeiro", en: "per barber" }, detail: { pt: "Serviços e preços organizados por profissional.", en: "Services and prices organized by barber." }, x: 520, y: 200 },
        { id: "whatsapp", label: "WhatsApp", sub: { pt: "mensagem pronta", en: "ready message" }, detail: { pt: "O botão abre a conversa com o serviço já escrito.", en: "The button opens the chat with the service already written." }, x: 720, y: 200 },
      ],
      edges: [
        ["visitor", "ssr"],
        ["ssr", "images"],
        ["ssr", "motion"],
        ["ssr", "catalog"],
        ["catalog", "whatsapp"],
      ],
      flows: [
        { id: "visit", label: { pt: "Da visita ao agendamento", en: "From visit to booking" }, nodes: ["visitor", "ssr", "catalog", "whatsapp"] },
        { id: "perf", label: { pt: "Desempenho e acessibilidade", en: "Performance & accessibility" }, nodes: ["visitor", "ssr", "images", "motion"] },
      ],
    },
  },
];
