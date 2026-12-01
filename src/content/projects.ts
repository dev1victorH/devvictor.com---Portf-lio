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
        pt: "Narrativa no scroll, catálogo por barbeiro, galeria e contato pelo WhatsApp",
        en: "Scroll storytelling, per-barber catalog, gallery and a WhatsApp contact button",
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
          pt: "Cada foto existe em várias larguras, em WebP, via srcset. O celular baixa só o que vai mostrar.",
          en: "Each photo ships in several widths as WebP via srcset. Phones download only what they'll display.",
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
        title: { pt: "Contato direto no WhatsApp", en: "Contact straight on WhatsApp" },
        why: {
          pt: "O botão de contato abre o WhatsApp, o canal que os clientes já usam.",
          en: "The contact button opens WhatsApp, the channel customers already use.",
        },
      },
    ],
    challenges: [],
    // Notas reais do PageSpeed Insights (celular), medidas em pauloesonely.com em 1º dez. 2026
    // (desempenho 97 depois das fotos responsivas; antes era 86).
    metrics: [
      { value: "97", label: { pt: "Desempenho no celular (PageSpeed Insights)", en: "Mobile performance (PageSpeed Insights)" } },
      { value: "97", label: { pt: "Acessibilidade", en: "Accessibility" } },
      { value: "100", label: { pt: "Boas práticas", en: "Best practices" } },
      { value: "100", label: { pt: "SEO", en: "SEO" } },
    ],
    testimonial: { quote: { pt: "", en: "" }, author: "", role: { pt: "", en: "" } },
    gallery: [],
    diagram: {
      nodes: [
        { id: "visitor", label: "Visitante", sub: { pt: "celular · 4G", en: "phone · 4G" }, detail: { pt: "Geralmente no celular, às vezes em rede lenta.", en: "Usually on a phone, sometimes on a slow network." }, x: 90, y: 200 },
        { id: "ssr", label: "TanStack Start", sub: { pt: "SSR", en: "SSR" }, detail: { pt: "Entrega o HTML pronto, rápido para pessoas e para buscadores.", en: "Delivers ready HTML, fast for people and search engines." }, x: 300, y: 200 },
        { id: "images", label: "Imagens WebP", sub: { pt: "responsivas", en: "responsive" }, detail: { pt: "Vários tamanhos por foto; o navegador escolhe o menor que serve.", en: "Several sizes per photo; the browser picks the smallest that fits." }, x: 300, y: 60 },
        { id: "motion", label: "GSAP", sub: { pt: "narrativa · movimento reduzido", en: "storytelling · reduced motion" }, detail: { pt: "Cenas no scroll que desligam com “reduzir movimento”.", en: "Scroll scenes that switch off with “reduce motion”." }, x: 300, y: 340 },
        { id: "catalog", label: "Catálogo", sub: { pt: "por barbeiro", en: "per barber" }, detail: { pt: "Serviços e preços organizados por profissional.", en: "Services and prices organized by barber." }, x: 520, y: 200 },
        { id: "whatsapp", label: "WhatsApp", sub: { pt: "contato", en: "contact" }, detail: { pt: "O botão abre a conversa direto com a barbearia.", en: "The button opens a chat straight with the shop." }, x: 720, y: 200 },
      ],
      edges: [
        ["visitor", "ssr"],
        ["ssr", "images"],
        ["ssr", "motion"],
        ["ssr", "catalog"],
        ["catalog", "whatsapp"],
      ],
      flows: [
        { id: "visit", label: { pt: "Da visita ao contato", en: "From visit to contact" }, nodes: ["visitor", "ssr", "catalog", "whatsapp"] },
        { id: "perf", label: { pt: "Desempenho e acessibilidade", en: "Performance & accessibility" }, nodes: ["visitor", "ssr", "images", "motion"] },
      ],
    },
  },
  {
    id: "orderbot",
    slug: { pt: "bot-pedidos-telegram", en: "telegram-order-bot" },
    title: { pt: "Bot de impressão de pedidos", en: "Order printing bot" },
    client: "Telegram · Python",
    status: { pt: "Em uso · cliente real", en: "In use · real client" },
    statusKind: "live",
    period: { pt: "Mai 2026", en: "May 2026" },
    summary: {
      pt: "A cliente manda o pedido no Telegram e ele sai impresso na impressora térmica da loja, sem ninguém digitar de novo.",
      en: "The client sends an order on Telegram and it comes out of the shop's thermal printer, with nobody retyping it.",
    },
    role: { pt: "Levantamento com a cliente, código e instalação", en: "Requirements with the client, code and setup" },
    highlights: [
      {
        pt: "Texto livre vira cupom: entende “cliente Ana quer …” e lista os itens um por linha",
        en: "Free text becomes a receipt: it understands “cliente Ana quer …” and lists one item per line",
      },
      {
        pt: "Observações entre parênteses saem em negrito, com data, hora e nome do cliente",
        en: "Notes in parentheses print in bold, with date, time and customer name",
      },
      {
        pt: "Token fora do código, modo de teste sem impressora e início automático com o Windows",
        en: "Token kept out of the code, a printer-free test mode and auto-start with Windows",
      },
    ],
    stack: ["Python", "python-telegram-bot", "Telegram Bot API", "ESC/POS", "Windows"],
    liveUrl: "",
    repoUrl: "https://github.com/dev1victorH/bot-service",
    device: "chat",
    problem: {
      pt: "Uma amiga com um pequeno comércio recebia pedidos por mensagem e precisava copiar cada um à mão para imprimir. Isso tomava tempo e abria espaço para erro. A solução tinha de ser simples: usar o celular que ela já tinha e a impressora térmica que já estava na loja.",
      en: "A friend with a small shop received orders by message and had to copy each one by hand to print it. That took time and invited mistakes. The fix had to be simple: use the phone she already had and the thermal printer already in the shop.",
    },
    decisions: [
      {
        title: { pt: "Telegram como entrada", en: "Telegram as the input" },
        why: {
          pt: "A API oficial de bots é gratuita e estável, e a cliente não precisa instalar nem aprender nada novo.",
          en: "The official bot API is free and stable, and the client doesn't need to install or learn anything new.",
        },
      },
      {
        title: { pt: "Segredo em variável de ambiente", en: "Secret in an environment variable" },
        why: {
          pt: "O token do bot nunca entra no código nem no GitHub: o programa lê TELEGRAM_BOT_TOKEN e avisa se ele faltar.",
          en: "The bot token never goes into the code or GitHub: the program reads TELEGRAM_BOT_TOKEN and warns when it's missing.",
        },
      },
      {
        title: { pt: "Modo de teste", en: "Test mode" },
        why: {
          pt: "Com --test, o pedido é salvo em arquivo e não vai para a impressora. Dá para validar tudo sem gastar papel.",
          en: "With --test, the order is saved to a file and skips the printer, so everything can be checked without wasting paper.",
        },
      },
      {
        title: { pt: "Liga sozinho", en: "Starts on its own" },
        why: {
          pt: "Configurado no Agendador de Tarefas do Windows, o bot sobe junto com o computador da loja.",
          en: "Set up in Windows Task Scheduler, the bot starts together with the shop's computer.",
        },
      },
    ],
    challenges: [
      {
        pt: "Próximo passo: aceitar pedidos só das contas autorizadas pela cliente, para que um desconhecido que encontre o bot não consiga imprimir nada.",
        en: "Next step: accept orders only from accounts the client authorizes, so a stranger who finds the bot can't print anything.",
      },
    ],
    metrics: [],
    testimonial: { quote: { pt: "", en: "" }, author: "", role: { pt: "", en: "" } },
    gallery: [],
    diagram: {
      nodes: [
        { id: "phone", label: "Telegram", sub: { pt: "celular da cliente", en: "client's phone" }, detail: { pt: "A cliente escreve o pedido como uma mensagem comum.", en: "The client writes the order like any message." }, x: 90, y: 200 },
        { id: "bot", label: "Bot em Python", sub: { pt: "python-telegram-bot", en: "python-telegram-bot" }, detail: { pt: "Roda no PC da loja e busca novas mensagens na API do Telegram.", en: "Runs on the shop's PC and polls the Telegram API for new messages." }, x: 300, y: 200 },
        { id: "parse", label: "Leitura do pedido", sub: { pt: "cliente · itens · obs", en: "customer · items · notes" }, detail: { pt: "Separa o nome do cliente, os itens e as observações.", en: "Splits out the customer name, items and notes." }, x: 510, y: 90 },
        { id: "file", label: "Arquivo do pedido", sub: { pt: "pasta pedidos/", en: "orders/ folder" }, detail: { pt: "Cada pedido vira um arquivo com data e hora, que também serve de histórico.", en: "Each order becomes a timestamped file that doubles as a history." }, x: 510, y: 310 },
        { id: "printer", label: "Impressora térmica", sub: { pt: "Windows · ESC/POS", en: "Windows · ESC/POS" }, detail: { pt: "Recebe o cupom com fonte maior e observações em negrito.", en: "Gets the receipt with larger type and bold notes." }, x: 720, y: 310 },
        { id: "reply", label: "Confirmação", sub: { pt: "resposta no chat", en: "reply in chat" }, detail: { pt: "O bot responde se imprimiu ou se houve erro na impressora.", en: "The bot replies whether it printed or hit a printer error." }, x: 720, y: 90 },
      ],
      edges: [
        ["phone", "bot"],
        ["bot", "parse"],
        ["parse", "file"],
        ["file", "printer"],
        ["bot", "reply"],
      ],
      flows: [
        { id: "order", label: { pt: "Do pedido ao cupom", en: "From order to receipt" }, nodes: ["phone", "bot", "parse", "file", "printer"] },
        { id: "feedback", label: { pt: "Confirmação para a cliente", en: "Confirmation to the client" }, nodes: ["phone", "bot", "reply"] },
      ],
    },
  },
];
