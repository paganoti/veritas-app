import type { AvatarDefinition } from "@/types/veritas";

export interface NavItemConfig {
  label: string;
  href: string;
  icon:
    | "home"
    | "heart-handshake"
    | "sparkles"
    | "network"
    | "book-open"
    | "shield"
    | "library"
    | "crown"
    | "bookmark"
    | "settings";
  description: string;
}

export interface NavGroupConfig {
  title: string;
  items: NavItemConfig[];
}

/**
 * Estrutura oficial de navegação (Seção 6):
 * - Início (Formação diária, tempo litúrgico e acessos rápidos)
 * - Vida espiritual (Exame de consciência; Orações e devoções)
 * - Conhecimento (Árvore do conhecimento; Central de catecismos; Apologética; Biblioteca; Santos da Igreja)
 * - Área pessoal (Minha coleção; Configurações)
 * Intencionalmente SEM abas separadas para Formação Diária, Calendário Litúrgico ou Trilhas.
 */
export const NAVIGATION_GROUPS: NavGroupConfig[] = [
  {
    title: "Início",
    items: [
      {
        label: "Início",
        href: "/inicio",
        icon: "home",
        description: "Formação diária em 3 pilares e tempo litúrgico",
      },
    ],
  },
  {
    title: "Vida espiritual",
    items: [
      {
        label: "Exame de consciência",
        href: "/exame-de-consciencia",
        icon: "heart-handshake",
        description: "Preparação privada e serena para a Confissão (Confessio)",
      },
      {
        label: "Orações e devoções",
        href: "/oracoes",
        icon: "sparkles",
        description: "Orações, Santo Rosário, novenas, Palavra do Dia e Liturgia das Horas",
      },
    ],
  },
  {
    title: "Conhecimento",
    items: [
      {
        label: "Árvore do conhecimento",
        href: "/conhecimento",
        icon: "network",
        description: "8 ramos e 55 assuntos interligados da fé católica",
      },
      {
        label: "Central de catecismos",
        href: "/catecismos",
        icon: "book-open",
        description: "CIC, Catecismo Romano, São Pio X, comparação e 365 dias",
      },
      {
        label: "Apologética",
        href: "/apologetica",
        icon: "shield",
        description: "Razões da fé e trilhas de estudo estruturadas",
      },
      {
        label: "Biblioteca",
        href: "/biblioteca",
        icon: "library",
        description: "Catálogo completo com 655 obras rastreadas e leitor sob demanda",
      },
      {
        label: "Santos da Igreja",
        href: "/santos",
        icon: "crown",
        description: "Enciclopédia de santos, beatos, doutores e Padres da Igreja",
      },
    ],
  },
  {
    title: "Área pessoal",
    items: [
      {
        label: "Minha coleção",
        href: "/minha-colecao",
        icon: "bookmark",
        description: "Favoritos, leituras em andamento e histórico pessoal",
      },
      {
        label: "Configurações",
        href: "/configuracoes",
        icon: "settings",
        description: "Conta, avatares católicos, aparência, liturgia e privacidade",
      },
    ],
  },
];

export const CATHOLIC_AVATARS: AvatarDefinition[] = [
  {
    avatar_code: "AVT-01",
    label: "Cristo Pantocrator (Chi-Rho)",
    category: "Nosso Senhor",
    image_path: "/avatars/cristo-chi-rho.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-02",
    label: "Nossa Senhora",
    category: "Nossa Senhora",
    image_path: "/avatars/nossa-senhora.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-03",
    label: "Medalha de São Bento",
    category: "Santos",
    image_path: "/avatars/sao-bento.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-04",
    label: "São Miguel Arcanjo",
    category: "Anjos",
    image_path: "/avatars/sao-miguel.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-05",
    label: "São José",
    category: "Santos",
    image_path: "/avatars/sao-jose.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-06",
    label: "Santo Agostinho",
    category: "Doutores da Igreja",
    image_path: "/avatars/santo-agostinho.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-07",
    label: "São Tomás de Aquino",
    category: "Doutores da Igreja",
    image_path: "/avatars/sao-tomas.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-08",
    label: "São Francisco de Assis",
    category: "Santos",
    image_path: "/avatars/sao-francisco.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-09",
    label: "Santa Teresinha",
    category: "Doutores da Igreja",
    image_path: "/avatars/santa-teresinha.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-10",
    label: "Santa Teresa de Ávila",
    category: "Doutores da Igreja",
    image_path: "/avatars/santa-teresa.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-11",
    label: "São Padre Pio",
    category: "Santos",
    image_path: "/avatars/padre-pio.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-12",
    label: "Santíssima Eucaristia",
    category: "Sacramentos",
    image_path: "/avatars/eucaristia.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-13",
    label: "Arte Sacra — Vitral",
    category: "Arte Sacra",
    image_path: "/avatars/arte-sacra.svg",
    credit: "Emblema iconográfico original Veritas",
  },
  {
    avatar_code: "AVT-14",
    label: "Chaves de São Pedro",
    category: "Símbolos Católicos",
    image_path: "/avatars/chaves-pedro.svg",
    credit: "Emblema iconográfico original Veritas",
  },
];

export const ARTWORK_CREDITS = [
  {
    file: "/images/hero-ordinary.jpg",
    title: "Scriptorium Monástico e Claustro sob Luz Dourada",
    usage: "Cabeçalho editorial — Tempo Comum",
    credit: "Pintura digital autoral em estilo barroco criada exclusivamente para o Projeto Veritas",
  },
  {
    file: "/images/hero-advent-lent.jpg",
    title: "Altar de Pedra, Códice das Escrituras e Cera Acesa",
    usage: "Cabeçalho editorial — Advento e Quaresma",
    credit: "Pintura digital autoral em estilo renascentista criada exclusivamente para o Projeto Veritas",
  },
  {
    file: "/images/hero-christmas-easter.jpg",
    title: "Luz Pascal na Cúpula da Basílica com Lírios Brancos",
    usage: "Cabeçalho editorial — Tempo do Natal e Tempo Pascal",
    credit: "Pintura digital autoral em estilo renascentista criada exclusivamente para o Projeto Veritas",
  },
  {
    file: "/images/hero-pentecost.jpg",
    title: "Descida do Espírito Santo no Cenáculo",
    usage: "Cabeçalho editorial — Solenidade de Pentecostes e festas vermelhas",
    credit: "Pintura digital autoral em estilo barroco criada exclusivamente para o Projeto Veritas",
  },
  {
    file: "/images/rosary-banner.jpg",
    title: "Santo Rosário, Manuscrito Iluminado e Rosas Brancas",
    usage: "Central de Orações e Santo Rosário Meditado",
    credit: "Pintura digital autoral em estilo renascentista criada exclusivamente para o Projeto Veritas",
  },
  {
    file: "/images/library-banner.jpg",
    title: "Biblioteca Histórica Monástica em Luz de Lanterna",
    usage: "Biblioteca Digital Católica",
    credit: "Pintura digital autoral em estilo barroco criada exclusivamente para o Projeto Veritas",
  },
  {
    file: "/images/rosary/goz-1.jpg .. glo-5.jpg",
    title: "Coleção dos 20 Mistérios do Santo Rosário (Fra Angelico, Ghirlandaio, Honthorst, Rembrandt, Dürer, Piero della Francesca, Giotto, Rafael, Juan de Juanes, Mantegna, Caravaggio, Ciseri, Ticiano, Velázquez, El Greco, Gentile da Fabriano)",
    usage: "Galeria visual e meditação guiada do Santo Rosário (/rosario)",
    credit: "20 pinturas clássicas em Domínio Público (PD-Art · Wikimedia Commons)",
  },
];
