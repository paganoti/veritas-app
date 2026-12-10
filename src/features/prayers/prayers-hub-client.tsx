"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  ExternalLink,
  Flame,
  Focus,
  HeartHandshake,
  Info,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type {
  DevotionItem,
  ExternalSourceItem,
  LiturgicalDayInfo,
  NovenaItem,
  PrayerCatalogItem,
} from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import { FavoriteButton } from "@/components/ui/favorite-button";
import { cn, normalizeText } from "@/lib/utils";

type HubTab = "oracoes" | "novenas" | "palavra" | "horas";
type LocalFontStep = 0 | 1 | 2 | 3;

const LOCAL_FONT_CLASSES: Record<LocalFontStep, string> = {
  0: "text-sm leading-relaxed",
  1: "text-base leading-loose",
  2: "text-lg leading-loose",
  3: "text-xl leading-loose",
};

const RIGHTS_STATUS_LABELS: Record<
  string,
  { label: string; description: string }
> = {
  formula_tradicional_compilacao_protegida: {
    label: "Fórmula tradicional · Compilação protegida",
    description:
      "A fórmula histórica pertence à tradição litúrgica e devocional da Igreja; a compilação editorial citada permanece vinculada ao acervo de referência.",
  },
  protegido_direitos_autorais_opus_dei: {
    label: "Direitos autorais da edição de origem",
    description:
      "O texto integral desta edição possui direitos autorais próprios; o Veritas exibe apenas os metadados verificados e a referência ao acervo.",
  },
  direitos_nao_verificados_restrito_local: {
    label: "Referência bibliográfica · Uso restrito",
    description:
      "Direitos editoriais não verificados para publicação aberta; consulte a obra referenciada na Biblioteca.",
  },
  obra_original_antiga_traducao_verificar: {
    label: "Obra antiga · Tradução sob verificação",
    description:
      "O texto original é histórico, mas a tradução moderna da compilação requer verificação de direitos.",
  },
  protegido_direitos_autorais: {
    label: "Protegido por direitos autorais",
    description:
      "Texto integral não reproduzido por respeito aos direitos autorais da edição original.",
  },
  possivel_dominio_publico_verificar_edicao: {
    label: "Domínio público provável (edição a verificar)",
    description:
      "Obra histórica possivelmente em domínio público, mantida sob critério editorial conservador.",
  },
  requer_revisao_editorial_e_direitos: {
    label: "Em revisão editorial e de direitos",
    description:
      "Item catalogado para referência, sujeito a revisão editorial antes de qualquer reprodução.",
  },
  requer_revisao_pastoral_e_direitos: {
    label: "Com ressalva pastoral e revisão de direitos",
    description:
      "Requer discernimento pastoral conforme a doutrina católica e verificação de direitos autorais.",
  },
  direitos_e_autoria_pendentes_verificacao: {
    label: "Autoria e direitos em verificação",
    description:
      "Atribuição histórica e situação editorial pendentes de confirmação documental.",
  },
  texto_liturgico_historico_reimpressao_2004: {
    label: "Texto litúrgico histórico (edição contemporânea)",
    description:
      "Obra litúrgica histórica em edição moderna; consulte o volume correspondente na Biblioteca.",
  },
};

/**
 * Fórmulas tradicionais curtas amplamente conhecidas em domínio público histórico da Igreja.
 * Nunca reproduzimos textos protegidos por direitos autorais de compilações modernas.
 */
const TRADITIONAL_PUBLIC_DOMAIN_FORMULAS: Record<
  string,
  { text: string[]; originNote: string }
> = {
  "sinal da cruz": {
    text: [
      "Em nome do Pai, e do Filho, e do Espírito Santo. Amém.",
      "Pelo sinal da Santa Cruz, livrai-nos Deus, Nosso Senhor, dos nossos inimigos. Em nome do Pai, e do Filho, e do Espírito Santo. Amém.",
    ],
    originNote:
      "Fórmula litúrgica tradicional da Igreja Católica em domínio público histórico.",
  },
  gloria: {
    text: [
      "Glória ao Pai, ao Filho e ao Espírito Santo.",
      "Como era no princípio, agora e sempre. Amém.",
    ],
    originNote:
      "Doxologia menor tradicional da Igreja em domínio público histórico.",
  },
  "pai nosso": {
    text: [
      "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino, seja feita a vossa vontade, assim na terra como no céu.",
      "O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.",
    ],
    originNote:
      "Oração dominical ensinada por Nosso Senhor (Mt 6,9-13), fórmula tradicional de uso universal em português.",
  },
  "ave maria": {
    text: [
      "Ave Maria, cheia de graça, o Senhor é convosco, bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus.",
      "Santa Maria, Mãe de Deus, rogai por nós pecadores, agora e na hora da nossa morte. Amém.",
    ],
    originNote:
      "Saudação angélica (Lc 1,28.42) e súplica eclesial tradicional em domínio público histórico.",
  },
  "salve rainha": {
    text: [
      "Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas.",
      "Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce sempre Virgem Maria.",
      "V. Rogai por nós, Santa Mãe de Deus.\nR. Para que sejamos dignos das promessas de Cristo. Amém.",
    ],
    originNote:
      "Antífona mariana tradicional (séc. XI, atribuída a Hermano Contracto) em domínio público histórico.",
  },
  "ato de contricao": {
    text: [
      "Meu Deus, eu me arrependo, de todo o coração, de todos os meus pecados e os detesto, porque pecando não só mereci as penas que justamente estabelecestes, mas principalmente porque Vos ofendi a Vós, sumo bem e digno de ser amado sobre todas as coisas.",
      "Por isso, proponho firmemente, com a ajuda da vossa graça, não mais pecar e fugir das ocasiões próximas de pecado. Amém.",
    ],
    originNote:
      "Fórmula tradicional de contrição em domínio público histórico (cf. CIC §§1451–1454).",
  },
  "credo apostolico": {
    text: [
      "Creio em Deus Pai todo-poderoso, criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor; que foi concebido pelo poder do Espírito Santo; nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado.",
      "Desceu à mansão dos mortos; ressuscitou ao terceiro dia; subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos.",
      "Creio no Espírito Santo, na Santa Igreja Católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne, na vida eterna. Amém.",
    ],
    originNote:
      "Símbolo dos Apóstolos — profissão de fé batismal tradicional da Igreja em domínio público histórico.",
  },
  "ao anjo da guarda": {
    text: [
      "Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e ilumina. Amém.",
    ],
    originNote:
      "Oração tradicional ao Anjo da Guarda (Angele Dei) em domínio público histórico.",
  },
  "vinde santo espirito": {
    text: [
      "Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor.",
      "V. Enviai o vosso Espírito e tudo será criado.\nR. E renovareis a face da terra.",
      "Oremos: Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo, Senhor nosso. Amém.",
    ],
    originNote:
      "Invocação litúrgica tradicional ao Espírito Santo em domínio público histórico.",
  },
  "anjo do senhor": {
    text: [
      "V. O Anjo do Senhor anunciou a Maria.\nR. E ela concebeu do Espírito Santo. (Ave-Maria)",
      "V. Eis aqui a serva do Senhor.\nR. Faça-se em mim segundo a vossa palavra. (Ave-Maria)",
      "V. E o Verbo se fez carne.\nR. E habitou entre nós. (Ave-Maria)",
      "V. Rogai por nós, Santa Mãe de Deus.\nR. Para que sejamos dignos das promessas de Cristo.",
      "Oremos: Infundi, Senhor, nós vos pedimos, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo conhecemos a encarnação de Cristo vosso Filho, pela sua paixão e cruz sejamos conduzidos à glória da ressurreição. Pelo mesmo Cristo, Senhor nosso. Amém.",
    ],
    originNote:
      "Oração tradicional do Angelus em domínio público histórico.",
  },
  angelus: {
    text: [
      "V. Angelus Domini nuntiavit Mariae.\nR. Et concepit de Spiritu Sancto. (Ave Maria)",
      "V. Ecce ancilla Domini.\nR. Fiat mihi secundum verbum tuum. (Ave Maria)",
      "V. Et Verbum caro factum est.\nR. Et habitavit in nobis. (Ave Maria)",
      "V. Ora pro nobis, sancta Dei Genetrix.\nR. Ut digni efficiamur promissionibus Christi.",
    ],
    originNote:
      "Fórmula latina tradicional do Angelus em domínio público histórico.",
  },
  "rainha do ceu": {
    text: [
      "V. Rainha do céu, alegrai-vos, aleluia!\nR. Porque Aquele que merecestes trazer em vosso ventre, aleluia!",
      "V. Ressuscitou como disse, aleluia!\nR. Rogai por nós a Deus, aleluia!",
      "V. Exultai e alegrai-vos, ó Virgem Maria, aleluia!\nR. Porque o Senhor ressuscitou verdadeiramente, aleluia!",
      "Oremos: Ó Deus, que vos dignastes alegrar o mundo com a ressurreição do vosso Filho, Nosso Senhor Jesus Cristo, concedei-nos, vos suplicamos, que, por sua Mãe, a Virgem Maria, alcancemos as alegrias da vida eterna. Por Cristo, Senhor nosso. Amém.",
    ],
    originNote:
      "Antífona pascal tradicional (Regina Coeli) em domínio público histórico.",
  },
  "regina coeli": {
    text: [
      "V. Regina caeli, laetare, alleluia.\nR. Quia quem meruisti portare, alleluia.",
      "V. Resurrexit, sicut dixit, alleluia.\nR. Ora pro nobis Deum, alleluia.",
      "V. Gaude et laetare, Virgo Maria, alleluia.\nR. Quia surrexit Dominus vere, alleluia.",
    ],
    originNote:
      "Antífona latina pascal tradicional em domínio público histórico.",
  },
  "lembrai vos": {
    text: [
      "Lembrai-vos, ó piíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado.",
      "Animado eu, pois, com igual confiança, a vós, Virgem entre todas singular, como a Mãe recorro; de vós me valho e, gemendo sob o peso dos meus pecados, me prostro aos vossos pés.",
      "Não desprezeis as minhas súplicas, ó Mãe do Filho de Deus humanado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos rogo. Amém.",
    ],
    originNote:
      "Oração mariana tradicional (Memorare, tradição católica clássica) em domínio público histórico.",
  },
  "alma de cristo": {
    text: [
      "Alma de Cristo, santificai-me. Corpo de Cristo, salvai-me. Sangue de Cristo, inebriai-me. Água do lado de Cristo, lavai-me. Paixão de Cristo, confortai-me.",
      "Ó bom Jesus, ouvi-me. Dentro das vossas chagas, escondei-me. Não permitais que eu me separe de vós. Do inimigo maligno, defendei-me. Na hora da minha morte, chamai-me e mandai-me ir para vós, para que com os vossos santos vos louve por todos os séculos dos séculos. Amém.",
    ],
    originNote:
      "Oração eucarística medieval tradicional (Anima Christi, séc. XIV) em domínio público histórico.",
  },
};

function findTraditionalFormula(prayer: PrayerCatalogItem) {
  const key = normalizeText(prayer.title);
  if (TRADITIONAL_PUBLIC_DOMAIN_FORMULAS[key]) {
    return TRADITIONAL_PUBLIC_DOMAIN_FORMULAS[key];
  }
  const origKey = normalizeText(prayer.original_name);
  if (TRADITIONAL_PUBLIC_DOMAIN_FORMULAS[origKey]) {
    return TRADITIONAL_PUBLIC_DOMAIN_FORMULAS[origKey];
  }
  return null;
}

const CANONICAL_HOURS = [
  {
    name: "Ofício das Leituras",
    latin: "Officium Lectionis",
    window: "A qualquer hora do dia ou da vigília noturna",
    role: "Escuta prolongada da Sagrada Escritura e dos Santos Padres",
    meaning:
      "Alimenta a inteligência da fé pela leitura meditada da Palavra de Deus e de trechos patrísticos ou magisteriais, mantendo viva a tradição orante da Igreja.",
    psalmLink: "Salmos de vigília, louvor e história da salvação (ex.: Sl 1, 2, 19, 105).",
  },
  {
    name: "Laudes (Oração da Manhã)",
    latin: "Laudes Matutinae",
    window: "Ao amanhecer",
    role: "Consagração do dia e memória da Ressurreição",
    meaning:
      "Um dos dois polos principais da Liturgia das Horas (Sacrosanctum Concilium, n. 89). Celebra Cristo, Sol nascente, e oferece ao Pai o trabalho e os encontros do dia que começa.",
    psalmLink: "Salmos matutinos e cânticos de louvor (ex.: Sl 63, 95, 148–150) e o Benedictus (Lc 1,68-79).",
  },
  {
    name: "Hora Terça",
    latin: "Tertia",
    window: "Por volta das 9h",
    role: "Memória da descida do Espírito Santo em Pentecostes",
    meaning:
      "Breve pausa santificadora no meio da manhã para renovar a docilidade ao Espírito Santo em meio às tarefas cotidianas.",
    psalmLink: "Salmos graduais e trechos do Salmo 119 (118).",
  },
  {
    name: "Hora Sexta",
    latin: "Sexta",
    window: "Por volta das 12h",
    role: "Memória da elevação de Cristo na Cruz",
    meaning:
      "Ao meio-dia, une o labor humano à oferta redentora de Cristo, pedindo retidão de intenção e perseverança.",
    psalmLink: "Salmos de confiança e proteção sob o calor do dia (ex.: Sl 91, Sl 121).",
  },
  {
    name: "Hora Nona",
    latin: "Nona",
    window: "Por volta das 15h",
    role: "Memória da morte salvífica de Cristo na Cruz",
    meaning:
      "Recorda a hora em que o Senhor entregou o espírito (Lc 23,44-46), convertendo o declínio da tarde em oração de gratidão e intercessão pela Igreja.",
    psalmLink: "Salmos de súplica confiante e fidelidade (ex.: Sl 122–128).",
  },
  {
    name: "Vésperas (Oração da Tarde)",
    latin: "Vesperae",
    window: "Ao entardecer",
    role: "Ação de graças pelo dia e memória do sacrifício vespertino",
    meaning:
      "Segundo polo principal do Ofício Divino. Eleva a oração da Igreja como incenso diante de Deus e culmina no cântico de Maria, o Magnificat (Lc 1,46-55).",
    psalmLink: "Salmos vespertinos e cânticos do Novo Testamento (ex.: Sl 141, Fl 2,6-11).",
  },
  {
    name: "Completas (Oração da Noite)",
    latin: "Completorium",
    window: "Antes do repouso noturno",
    role: "Exame breve do dia e entrega serena ao descanso",
    meaning:
      "Encerra a jornada em paz com Deus, unindo o breve exame de consciência, a proteção noturna do Salmo 91, o cântico de Simeão (Nunc Dimittis) e uma antífona mariana final.",
    psalmLink: "Salmos de confiança na noite (Sl 4, 31, 91, 134) e Nunc Dimittis (Lc 2,29-32).",
  },
];

export function PrayersHubClient({
  prayers,
  devotions,
  novenas,
  externalSources,
  liturgy,
  docTitles,
  initialQuery,
  initialTab,
}: {
  prayers: PrayerCatalogItem[];
  devotions: DevotionItem[];
  novenas: NovenaItem[];
  externalSources: ExternalSourceItem[];
  liturgy: LiturgicalDayInfo;
  docTitles: Record<string, { title: string; author: string }>;
  initialQuery: string;
  initialTab: string;
}) {
  const { novenaDays, toggleNovenaDay } = useVeritas();

  const resolvedInitialTab: HubTab =
    initialTab === "novenas" ||
    initialTab === "palavra" ||
    initialTab === "horas"
      ? initialTab
      : "oracoes";

  const [activeTab, setActiveTab] = useState<HubTab>(resolvedInitialTab);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedLanguage, setSelectedLanguage] = useState<"all" | "pt" | "la">(
    "all"
  );
  const [visibleCount, setVisibleCount] = useState(24);
  const [selectedPrayer, setSelectedPrayer] =
    useState<PrayerCatalogItem | null>(null);
  const [distractionFree, setDistractionFree] = useState(false);
  const [localFontStep, setLocalFontStep] = useState<LocalFontStep>(1);

  // Estado local de navegação dia a dia para cada novena
  const [selectedDayByNovena, setSelectedDayByNovena] = useState<
    Record<string, number>
  >(() => {
    const map: Record<string, number> = {};
    for (const n of novenas) {
      map[n.novena_id] = n.days[0]?.day ?? 1;
    }
    return map;
  });

  const categories = useMemo(() => {
    return Array.from(new Set(prayers.map((p) => p.category))).sort((a, b) =>
      a.localeCompare(b, "pt-BR")
    );
  }, [prayers]);

  const filteredPrayers = useMemo(() => {
    const needle = normalizeText(searchQuery);
    return prayers.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (selectedLanguage !== "all" && p.language !== selectedLanguage) {
        return false;
      }
      if (needle) {
        const hay = normalizeText(
          `${p.title} ${p.original_name} ${p.category} ${p.author_or_attribution} ${p.historical_origin} ${p.related_devotion}`
        );
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [prayers, searchQuery, selectedCategory, selectedLanguage]);

  const visiblePrayers = useMemo(
    () => filteredPrayers.slice(0, visibleCount),
    [filteredPrayers, visibleCount]
  );

  const officialExternalLinks = useMemo(() => {
    return externalSources.filter(
      (s) =>
        s.url.includes("vatican.va") ||
        s.url.includes("cnbb.org.br") ||
        s.url.includes("cancaonova.com")
    );
  }, [externalSources]);

  const activeFormula = selectedPrayer
    ? findTraditionalFormula(selectedPrayer)
    : null;

  const decreaseLocalFont = () =>
    setLocalFontStep((s) => (s > 0 ? ((s - 1) as LocalFontStep) : 0));
  const increaseLocalFont = () =>
    setLocalFontStep((s) => (s < 3 ? ((s + 1) as LocalFontStep) : 3));

  return (
    <div className="space-y-8">
      {/* Cabeçalho Contemplativo com /images/rosary-banner.jpg + CTA Santo Rosário */}
      <section className="space-y-8">
        <div
          className="flex flex-col justify-between gap-6 border-b pb-6 lg:flex-row lg:items-end"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <div className="max-w-2xl">
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              Vida de Oração · {liturgy.seasonName} · {prayers.length} orações ·{" "}
              {devotions.length} devoções
            </p>
            <h1 className="font-editorial mt-2 text-4xl font-normal tracking-tight sm:text-5xl">
              Orações e Devoções
            </h1>
            <p
              className="font-reading mt-3 text-[15px]"
              style={{ color: "var(--color-text-muted)" }}
            >
              Reze em comunhão com a tradição da Igreja: catálogo verificado em
              português e latim, novenas, devoções clássicas, orientação para a
              Palavra do Dia e introdução à Liturgia das Horas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/rosario"
              className="veritas-btn-primary inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs font-medium"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              <span>Abrir Santo Rosário Interativo</span>
            </Link>
            <Link
              href="/liturgia"
              className="veritas-btn-secondary inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs font-medium"
            >
              <CalendarDays className="h-4 w-4" strokeWidth={1.75} />
              <span>Leituras da Missa</span>
            </Link>
            <Link
              href="/exame-de-consciencia"
              className="veritas-btn-secondary inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-xs font-medium"
            >
              <HeartHandshake className="h-4 w-4" strokeWidth={1.75} />
              <span>Exame de Consciência</span>
            </Link>
          </div>
        </div>

        <figure className="space-y-2.5">
          <div
            className="overflow-hidden rounded-[2px] border"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rosary-banner.jpg"
              alt="Terço sobre madeira antiga iluminado por luz serena de oração"
              className="sacred-artwork-img aspect-[21/7] w-full object-cover"
            />
          </div>
          <figcaption
            className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <span className="font-editorial text-sm italic">
              Arte Sacra Devocional
            </span>
            <span className="text-[11px] opacity-80">
              Acervo Visual Veritas
            </span>
          </figcaption>
        </figure>
      </section>

      {/* Abas editoriais silenciosas da Central de Orações */}
      <div
        role="tablist"
        aria-label="Seções de Orações e Devoções"
        className="flex flex-wrap gap-x-7 gap-y-2 border-b"
        style={{ borderColor: "var(--color-hairline)" }}
      >
        {(
          [
            {
              id: "oracoes",
              label: `Orações (${prayers.length})`,
              icon: BookOpen,
            },
            {
              id: "novenas",
              label: `Novenas e Devoções (${novenas.length + devotions.length})`,
              icon: Flame,
            },
            {
              id: "palavra",
              label: "Palavra do Dia",
              icon: CalendarDays,
            },
            {
              id: "horas",
              label: "Liturgia das Horas",
              icon: Clock,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 pb-3 text-xs tracking-wide transition-colors sm:text-sm",
                isActive ? "font-medium" : "font-normal hover:text-[var(--color-text)]"
              )}
              style={{
                borderColor: isActive ? "var(--color-liturgical)" : "transparent",
                color: isActive ? "var(--color-text)" : "var(--color-text-muted)",
              }}
            >
              <Icon className="h-3.5 w-3.5 opacity-75" strokeWidth={1.5} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          ABA 1: ORAÇÕES (180 CATALOGADAS)
         ==================================================================== */}
      {activeTab === "oracoes" && (
        <section className="space-y-6" aria-label="Catálogo de Orações">
          {/* Barra de busca e filtros */}
          <div className="veritas-surface rounded-2xl p-5">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--color-text-muted)" }}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(24);
                  }}
                  placeholder="Buscar por título, devoção ou autor (ex.: Salve Rainha, São Tomás)..."
                  aria-label="Buscar orações"
                  className="w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                    color: "var(--color-text)",
                  }}
                />
              </div>

              <div className="md:col-span-4">
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setVisibleCount(24);
                  }}
                  aria-label="Filtrar por categoria"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                    color: "var(--color-text)",
                  }}
                >
                  <option value="all">
                    Todas as categorias ({categories.length})
                  </option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 md:col-span-3">
                {(
                  [
                    { id: "all", label: "Todos" },
                    { id: "pt", label: "PT" },
                    { id: "la", label: "Latim (LA)" },
                  ] as const
                ).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      setSelectedLanguage(lang.id);
                      setVisibleCount(24);
                    }}
                    className={cn(
                      "flex-1 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                      selectedLanguage === lang.id
                        ? "veritas-btn-primary"
                        : "veritas-btn-secondary"
                    )}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <p style={{ color: "var(--color-text-muted)" }}>
                Exibindo <strong>{visiblePrayers.length}</strong> de{" "}
                <strong>{filteredPrayers.length}</strong> orações encontradas
                (total no catálogo: {prayers.length}).
              </p>
              {(searchQuery ||
                selectedCategory !== "all" ||
                selectedLanguage !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                    setSelectedLanguage("all");
                    setVisibleCount(24);
                  }}
                  className="underline"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          {/* Grade de orações + painel de leitura */}
          {filteredPrayers.length === 0 ? (
            <div className="veritas-surface rounded-2xl p-8 text-center">
              <p className="font-editorial text-xl font-semibold">
                Nenhuma oração corresponde aos filtros atuais
              </p>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Tente buscar por outro termo ou retornar a todas as categorias.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visiblePrayers.map((prayer) => {
                const hasTraditional = Boolean(findTraditionalFormula(prayer));
                const sourceDoc = docTitles[prayer.source_doc_id];
                return (
                  <article
                    key={prayer.prayer_id}
                    className="veritas-surface flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                          {prayer.category}
                        </span>
                        <span
                          className="rounded border px-2 py-0.5 text-[11px] font-semibold uppercase"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          {prayer.language}
                        </span>
                      </div>

                      <h2 className="font-editorial mt-3 text-xl font-semibold leading-snug">
                        {prayer.title}
                      </h2>

                      <p
                        className="mt-1 text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {prayer.author_or_attribution}
                      </p>

                      {prayer.liturgical_season && (
                        <p
                          className="mt-2 text-xs font-medium"
                          style={{ color: "var(--color-liturgical)" }}
                        >
                          Tempo litúrgico: {prayer.liturgical_season}
                        </p>
                      )}

                      {prayer.requires_pastoral_note && (
                        <p
                          className="mt-2 flex items-center gap-1 text-xs"
                          style={{ color: "var(--color-accent)" }}
                        >
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          Inclui nota pastoral de discernimento
                        </p>
                      )}

                      <p
                        className="mt-2.5 text-xs leading-relaxed"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Fonte: {sourceDoc?.title ?? prayer.source_doc_id} · p.
                        digital {prayer.digital_page}
                      </p>
                    </div>

                    <div
                      className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPrayer(prayer);
                          setDistractionFree(false);
                        }}
                        className="veritas-btn-primary rounded-lg px-3.5 py-1.5 text-xs font-medium"
                      >
                        {hasTraditional ? "Ler oração" : "Abrir ficha e fonte"}
                      </button>

                      <FavoriteButton
                        entityType="prayer"
                        entityCode={prayer.prayer_id}
                        title={prayer.title}
                        href={`/oracoes?q=${encodeURIComponent(prayer.title)}`}
                        subtitle={`${prayer.category} · ${prayer.translation_identified}`}
                        compact
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {visibleCount < filteredPrayers.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="veritas-btn-secondary rounded-xl px-6 py-3 text-sm font-medium"
              >
                Carregar mais orações ({filteredPrayers.length - visibleCount}{" "}
                restantes)
              </button>
            </div>
          )}
        </section>
      )}

      {/* ====================================================================
          ABA 2: NOVENAS E DEVOÇÕES
         ==================================================================== */}
      {activeTab === "novenas" && (
        <div className="space-y-8">
          {/* Novenas reais de prayers/novenas.jsonl */}
          <section className="space-y-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold">
                Novenas e Períodos Devocionais do Acervo
              </h2>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Acompanhamento suave e opcional: marque os dias apenas como
                lembrete pessoal. Se interromper, retome em paz quando puder,
                sem culpa nem pressa.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {novenas.map((novena) => {
                const completedDays = novenaDays[novena.novena_id] ?? [];
                const activeDayNum =
                  selectedDayByNovena[novena.novena_id] ??
                  novena.days[0]?.day ??
                  1;
                const activeDayObj =
                  novena.days.find((d) => d.day === activeDayNum) ??
                  novena.days[0];
                const isDayMarked = completedDays.includes(
                  activeDayObj?.day ?? 1
                );
                const docInfo = docTitles[novena.source_doc_id];

                return (
                  <article
                    key={novena.novena_id}
                    className="veritas-surface flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="veritas-liturgical-badge rounded-full px-3 py-1 text-xs font-medium">
                          {novena.liturgical_period}
                        </span>
                        <span
                          className="text-xs"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {completedDays.length} de {novena.days.length}{" "}
                          {novena.days.length === 1
                            ? "roteiro marcado"
                            : "dias marcados"}
                        </span>
                      </div>

                      <h3 className="font-editorial mt-3 text-2xl font-semibold">
                        {novena.title}
                      </h3>
                      <p
                        className="mt-1 text-sm"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Autor / Tradição: {novena.author}
                      </p>

                      {/* Navegação dia a dia */}
                      <div className="mt-5">
                        <p
                          className="text-xs font-medium"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          Selecione o dia para consultar a referência:
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {novena.days.map((d) => {
                            const selected = d.day === activeDayObj?.day;
                            const done = completedDays.includes(d.day);
                            return (
                              <button
                                key={d.day}
                                type="button"
                                onClick={() =>
                                  setSelectedDayByNovena((prev) => ({
                                    ...prev,
                                    [novena.novena_id]: d.day,
                                  }))
                                }
                                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                                style={
                                  selected
                                    ? {
                                        backgroundColor:
                                          "var(--color-liturgical)",
                                        borderColor: "var(--color-liturgical)",
                                        color: "var(--color-liturgical-on)",
                                      }
                                    : done
                                      ? {
                                          backgroundColor:
                                            "var(--color-liturgical-soft)",
                                          borderColor:
                                            "var(--color-liturgical-border)",
                                          color: "var(--color-liturgical)",
                                        }
                                      : {
                                          backgroundColor:
                                            "var(--color-background)",
                                          borderColor: "var(--color-border)",
                                          color: "var(--color-text)",
                                        }
                                }
                              >
                                {done && <Check className="h-3 w-3" />}
                                {novena.days.length > 1
                                  ? `Dia ${d.day}`
                                  : "Roteiro diário"}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Cartão do dia selecionado */}
                      {activeDayObj && (
                        <div
                          className="mt-4 rounded-xl border p-4"
                          style={{
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-background)",
                          }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-sm">
                              {novena.days.length > 1
                                ? `${activeDayObj.day}º Dia — ${activeDayObj.date}`
                                : activeDayObj.date}
                            </p>
                            <span
                              className="text-xs"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              {novena.source_doc_id} · p. digital{" "}
                              {activeDayObj.digital_page}
                            </span>
                          </div>
                          <p
                            className="mt-2 text-xs leading-relaxed"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            Obra de referência:{" "}
                            <strong>
                              {docInfo?.title ?? novena.source_doc_id}
                            </strong>
                            . Consulte o texto integral na Biblioteca para
                            meditar com fidelidade à edição original.
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                toggleNovenaDay(
                                  novena.novena_id,
                                  activeDayObj.day
                                )
                              }
                              aria-pressed={isDayMarked}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                                isDayMarked
                                  ? "veritas-btn-primary"
                                  : "veritas-btn-secondary"
                              )}
                            >
                              <Check className="h-3.5 w-3.5" />
                              {isDayMarked
                                ? "Dia rezado (clique para desmarcar)"
                                : "Marcar este dia como rezado"}
                            </button>

                            <Link
                              href={`/biblioteca/${novena.source_doc_id}`}
                              className="inline-flex items-center gap-1 text-xs font-medium underline"
                              style={{ color: "var(--color-liturgical)" }}
                            >
                              Abrir na Biblioteca ({novena.source_doc_id})
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 9 Devoções reais de prayers/devotions.jsonl */}
          <section className="space-y-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold">
                Devoções Tradicionais da Igreja
              </h2>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--color-text-muted)" }}
              >
                Práticas de piedade enraizadas na liturgia e na espiritualidade
                católica, sempre ordenadas à união com Cristo.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {devotions.map((dev) => {
                const isRosary = dev.devotion_id === "DEV-001";
                return (
                  <article
                    key={dev.devotion_id}
                    className="veritas-surface flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                        {dev.category}
                      </span>
                      <h3 className="font-editorial mt-3 text-xl font-semibold">
                        {dev.name}
                      </h3>
                      <p
                        className="mt-2 text-sm leading-relaxed"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {dev.summary}
                      </p>
                      <p
                        className="mt-3 text-xs"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        Conexão litúrgica: {dev.liturgical_connection}
                      </p>

                      {dev.related_docs.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {dev.related_docs.map((docId) => (
                            <Link
                              key={docId}
                              href={`/biblioteca/${docId}`}
                              title={docTitles[docId]?.title ?? docId}
                              className="rounded border px-2 py-0.5 text-[11px] underline hover:opacity-80"
                              style={{
                                borderColor: "var(--color-border)",
                                color: "var(--color-text-muted)",
                              }}
                            >
                              {docId}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      {isRosary ? (
                        <Link
                          href="/rosario"
                          className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Rezar no Rosário Interativo
                        </Link>
                      ) : (
                        <Link
                          href={`/biblioteca/${dev.related_docs[0] ?? "DOC-0507"}`}
                          className="veritas-btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
                        >
                          Ver fontes no acervo
                        </Link>
                      )}

                      <FavoriteButton
                        entityType="devotion"
                        entityCode={dev.devotion_id}
                        title={dev.name}
                        href={isRosary ? "/rosario" : "/oracoes?tab=novenas"}
                        subtitle={dev.category}
                        compact
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          ABA 3: PALAVRA DO DIA (TRANSPARÊNCIA INTEGRAL)
         ==================================================================== */}
      {activeTab === "palavra" && (
        <section className="space-y-6" aria-label="Palavra do Dia">
          <div className="veritas-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="veritas-liturgical-badge rounded-full px-3 py-1 font-medium">
                {liturgy.seasonName} · Cor {liturgy.colorName}
              </span>
              <span
                className="capitalize"
                style={{ color: "var(--color-text-muted)" }}
              >
                {liturgy.formattedDate}
              </span>
            </div>

            <h2 className="font-editorial mt-4 text-3xl font-semibold">
              {liturgy.celebrationName ?? `${liturgy.weekdayName} — ${liturgy.seasonName}`}
            </h2>
            <p
              className="mt-1 text-xs font-medium uppercase tracking-wider"
              style={{ color: "var(--color-liturgical)" }}
            >
              {liturgy.celebrationRank}
            </p>
            <p
              className="font-reading mt-3 max-w-3xl"
              style={{ color: "var(--color-text-muted)" }}
            >
              {liturgy.liturgicalNote}
            </p>

            {/* Transparência honesta sobre o Lecionário oficial da CNBB */}
            <div
              className="mt-6 rounded-xl border p-5"
              style={{
                borderColor: "var(--color-liturgical-border)",
                backgroundColor: "var(--color-liturgical-soft)",
              }}
            >
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-5 w-5 shrink-0"
                  style={{ color: "var(--color-liturgical)" }}
                />
                <div className="space-y-2 text-sm leading-relaxed">
                  <p className="font-semibold">
                    Nota de transparência litúrgica (Lecionário Oficial da CNBB)
                  </p>
                  <p style={{ color: "var(--color-text-muted)" }}>
                    O texto oficial das leituras diárias da Santa Missa no
                    Brasil pertence ao{" "}
                    <strong>Lecionário da Conferência Nacional dos Bispos do Brasil (CNBB)</strong>{" "}
                    e possui direitos autorais próprios que exigem integração
                    externa licenciada. Por rigor documental e respeito à
                    Liturgia, o Veritas <strong>nunca inventa, improvisa ou simula</strong>{" "}
                    as leituras oficiais do dia.
                  </p>
                </div>
              </div>
            </div>

            {/* Diferenciação explícita: Texto Litúrgico vs Homilia Publicada vs Reflexão Editorial */}
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                  Fonte Normativa
                </span>
                <h3 className="font-editorial mt-2 text-lg font-semibold">
                  Leituras Litúrgicas Oficiais
                </h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Texto proclamado na Santa Missa conforme o Missal Romano e o
                  Lecionário aprovado pela CNBB e pela Santa Sé. Consulte nos
                  portais oficiais abaixo.
                </p>
              </div>

              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                  Homilia Publicada
                </span>
                <h3 className="font-editorial mt-2 text-lg font-semibold">
                  Homilias do Santo Padre e do Clero
                </h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Pregações efetivamente proferidas e publicadas oficialmente
                  (como as homilias papais em <em>vatican.va</em>), sempre com
                  autoria, data e fonte explícitas.
                </p>
              </div>

              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                  Reflexão Editorial
                </span>
                <h3 className="font-editorial mt-2 text-lg font-semibold">
                  Formação Diária Veritas
                </h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Meditação e estudo originais elaborados a partir de obras
                  verificadas do acervo católico — claramente identificados como
                  conteúdo editorial formativo.
                </p>
                <Link
                  href="/inicio"
                  className="mt-2 inline-block text-xs font-medium underline"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Abrir Estudo e Meditação de hoje →
                </Link>
              </div>
            </div>

            {/* Links oficiais verificados */}
            <div className="mt-6">
              <h3 className="font-editorial text-xl font-semibold">
                Portais oficiais e complementares verificados
              </h3>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                {officialExternalLinks.map((src) => (
                  <a
                    key={src.external_source_id}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl border p-4 transition-colors hover:border-[var(--color-liturgical)]"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                        Categoria {src.authority_tier}
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        style={{ color: "var(--color-liturgical)" }}
                      />
                    </div>
                    <p className="mt-2 font-medium text-sm group-hover:underline">
                      {src.name}
                    </p>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {src.role_in_veritas}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          ABA 4: LITURGIA DAS HORAS (7 HORAS CANÔNICAS + 150 SALMOS DOC-0099)
         ==================================================================== */}
      {activeTab === "horas" && (
        <section className="space-y-6" aria-label="Liturgia das Horas">
          <div className="veritas-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium">
                <Sun className="h-3.5 w-3.5" />
                Ofício Divino · Oração Pública da Igreja
              </span>
            </div>

            <h2 className="font-editorial mt-3 text-3xl font-semibold">
              Liturgia das Horas
            </h2>
            <p
              className="font-reading mt-2 max-w-3xl"
              style={{ color: "var(--color-text-muted)" }}
            >
              A Liturgia das Horas santifica o curso inteiro do dia e da noite
              por meio dos Salmos, hinos, leituras bíblicas e intercessões,
              unindo toda a Igreja à oração incessante de Cristo ao Pai (CIC
              §§1174–1178).
            </p>

            {/* Aviso honesto + ligação com os 150 Salmos do acervo local (DOC-0099) */}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-liturgical-border)",
                  backgroundColor: "var(--color-liturgical-soft)",
                }}
              >
                <p className="text-sm font-semibold">
                  Os 150 Salmos no acervo local (DOC-0099)
                </p>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  O Saltério constitui o coração da Liturgia das Horas,
                  distribuído em ciclos semanais de quatro semanas. Você pode
                  consultar o Livro dos Salmos na edição bíblica catalogada no
                  acervo do Veritas ({docTitles["DOC-0099"]?.title ?? "DOC-0099"}).
                </p>
                <Link
                  href="/biblioteca/DOC-0099"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium underline"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Abrir Bíblia / Saltério na Biblioteca (DOC-0099) →
                </Link>
              </div>

              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p className="text-sm font-semibold">
                  Aviso sobre o texto oficial integral do Ofício Divino
                </p>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  A edição oficial completa da Liturgia das Horas em língua
                  portuguesa (CNBB / Paulus / Vozes / Ave-Maria / Paulinas) é
                  protegida por direitos autorais e requer edição licenciada.
                  Para rezar o texto oficial do dia, utilize uma edição impressa
                  ou os portais oficiais indicados abaixo.
                </p>
              </div>
            </div>

            {/* As 7 Horas Canônicas */}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {CANONICAL_HOURS.map((hour, index) => (
                <article
                  key={hour.name}
                  className="rounded-xl border p-5"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                      {index + 1}ª Hora · {hour.window}
                    </span>
                    <span
                      className="text-xs italic"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {hour.latin}
                    </span>
                  </div>
                  <h3 className="font-editorial mt-2.5 text-xl font-semibold">
                    {hour.name}
                  </h3>
                  <p
                    className="mt-1 text-xs font-medium"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {hour.role}
                  </p>
                  <p
                    className="mt-2 text-sm leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {hour.meaning}
                  </p>
                  <p
                    className="mt-2.5 border-t pt-2 text-xs"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <strong>Relação com o Saltério:</strong> {hour.psalmLink}
                  </p>
                </article>
              ))}
            </div>

            {/* Links oficiais */}
            <div
              className="mt-6 flex flex-wrap items-center gap-3 border-t pt-5"
              style={{ borderColor: "var(--color-border)" }}
            >
              <span
                className="text-xs font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
                Fontes oficiais para consulta externa:
              </span>
              {officialExternalLinks.map((src) => (
                <a
                  key={src.external_source_id}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  {src.name}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          MODAL / MODO DE LEITURA SEM DISTRAÇÕES PARA A ORAÇÃO SELECIONADA
         ==================================================================== */}
      {selectedPrayer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="prayer-reader-title"
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4",
            distractionFree ? "bg-[var(--color-background)] p-0 sm:p-6" : "bg-black/60 backdrop-blur-sm"
          )}
        >
          <div
            className={cn(
              "veritas-surface relative w-full overflow-y-auto",
              distractionFree
                ? "min-h-screen max-w-3xl rounded-none border-0 p-6 sm:min-h-0 sm:rounded-2xl sm:border sm:p-10"
                : "max-h-[90vh] max-w-2xl rounded-2xl p-6 sm:p-8"
            )}
          >
            {/* Controles superiores: tamanho da fonte local, modo sem distrações, favoritar, fechar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={decreaseLocalFont}
                  disabled={localFontStep === 0}
                  className="veritas-btn-secondary rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                  aria-label="Diminuir tamanho da fonte desta oração"
                >
                  A−
                </button>
                <button
                  type="button"
                  onClick={increaseLocalFont}
                  disabled={localFontStep === 3}
                  className="veritas-btn-secondary rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                  aria-label="Aumentar tamanho da fonte desta oração"
                >
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => setDistractionFree((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                    distractionFree
                      ? "veritas-btn-primary"
                      : "veritas-btn-secondary"
                  )}
                >
                  <Focus className="h-3.5 w-3.5" />
                  {distractionFree
                    ? "Sair do modo sem distrações"
                    : "Modo sem distrações"}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <FavoriteButton
                  entityType="prayer"
                  entityCode={selectedPrayer.prayer_id}
                  title={selectedPrayer.title}
                  href={`/oracoes?q=${encodeURIComponent(selectedPrayer.title)}`}
                  subtitle={`${selectedPrayer.category} · ${selectedPrayer.translation_identified}`}
                  compact
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPrayer(null);
                    setDistractionFree(false);
                  }}
                  aria-label="Fechar leitor de oração"
                  className="veritas-btn-secondary rounded-lg p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="veritas-liturgical-badge rounded-full px-2.5 py-0.5 font-medium">
                  {selectedPrayer.category}
                </span>
                <span style={{ color: "var(--color-text-muted)" }}>
                  Idioma: {selectedPrayer.translation_identified} (
                  {selectedPrayer.language.toUpperCase()})
                </span>
              </div>

              <h2
                id="prayer-reader-title"
                className="font-editorial mt-3 text-3xl font-semibold"
              >
                {selectedPrayer.title}
              </h2>

              <p
                className="mt-1 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Autoria / Atribuição: {selectedPrayer.author_or_attribution}
              </p>

              {/* Ressalva pastoral se aplicável */}
              {selectedPrayer.requires_pastoral_note && (
                <div
                  className="mt-4 flex items-start gap-2.5 rounded-xl border p-4 text-xs leading-relaxed"
                  style={{
                    borderColor: "var(--color-liturgical-border)",
                    backgroundColor: "var(--color-liturgical-soft)",
                  }}
                >
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: "var(--color-liturgical)" }}
                  />
                  <p>
                    <strong>Nota Pastoral:</strong> Esta devoção histórica exige
                    discernimento pastoral conforme o ensinamento da Igreja
                    Católica sobre revelações privadas e promessas devocionais.
                  </p>
                </div>
              )}

              {/* Texto da fórmula tradicional histórica (se disponível) OU orientação honesta sem inventar texto */}
              {activeFormula ? (
                <div
                  className="mt-5 rounded-xl border p-6"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <div
                    className={cn(
                      "font-reading space-y-4 whitespace-pre-line",
                      LOCAL_FONT_CLASSES[localFontStep]
                    )}
                  >
                    {activeFormula.text.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                  <p
                    className="mt-5 border-t pt-3 text-xs"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <strong>Nota de origem:</strong> {activeFormula.originNote}
                  </p>
                </div>
              ) : (
                <div
                  className="mt-5 rounded-xl border p-6"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <p
                    className={cn(
                      "font-reading",
                      LOCAL_FONT_CLASSES[localFontStep]
                    )}
                  >
                    {selectedPrayer.meaning}
                  </p>
                  <p
                    className="mt-4 text-xs leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Por respeito aos direitos editoriais da compilação de
                    referência, o texto integral desta entrada não é reproduzido
                    automaticamente aqui. Você pode consultar a referência
                    original na Biblioteca do Veritas.
                  </p>
                </div>
              )}

              {/* Metadados honestos de origem, referência e direitos (ocultos no modo foco total se preferir, ou mantidos discretos) */}
              {!distractionFree && (
                <div
                  className="mt-5 space-y-2 rounded-xl border p-4 text-xs"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-surface-elevated)",
                  }}
                >
                  <p>
                    <strong>Origem catalogada:</strong>{" "}
                    {selectedPrayer.historical_origin}
                  </p>
                  <p>
                    <strong>Referência no acervo:</strong>{" "}
                    <Link
                      href={`/biblioteca/${selectedPrayer.source_doc_id}`}
                      className="font-medium underline"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {docTitles[selectedPrayer.source_doc_id]?.title ??
                        selectedPrayer.source_doc_id}{" "}
                      ({selectedPrayer.source_doc_id})
                    </Link>{" "}
                    · Página digital {selectedPrayer.digital_page}
                  </p>
                  <p>
                    <strong>Direitos de uso:</strong>{" "}
                    {RIGHTS_STATUS_LABELS[selectedPrayer.usage_rights_status]
                      ?.label ?? selectedPrayer.usage_rights_status}
                  </p>
                  {RIGHTS_STATUS_LABELS[selectedPrayer.usage_rights_status] && (
                    <p style={{ color: "var(--color-text-muted)" }}>
                      {
                        RIGHTS_STATUS_LABELS[selectedPrayer.usage_rights_status]
                          .description
                      }
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
