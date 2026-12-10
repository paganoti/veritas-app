/**
 * Arte Sacra Mensal e Litúrgica — Tradição Devocional dos 12 Meses da Igreja.
 *
 * Finalidade estritamente educativa, artística e contemplativa:
 * apresenta a devoção tradicional de cada mês, sua medalha iconográfica,
 * pintura sacra associada, santo de referência, contexto histórico,
 * significado espiritual e caminhos de aprofundamento no Veritas.
 * Sem gamificação, pontuações ou competição religiosa.
 */

export interface MonthlySacredArtInfo {
  month: number; // 1..12
  monthName: string;
  devotionTitle: string;
  medalTitle: string;
  medalMonogram: string;
  medalLatinMotto: string;
  patronSaintName: string;
  patronSaintHref: string;
  artworkSrc: string;
  artworkTitle: string;
  artworkCredit: string;
  historicalContext: string;
  spiritualMeaning: string;
  deepeningLinks: Array<{ label: string; href: string }>;
}

const MONTHLY_DEVOTIONS: Record<number, MonthlySacredArtInfo> = {
  1: {
    month: 1,
    monthName: "Janeiro",
    devotionTitle: "Santíssimo Nome de Jesus",
    medalTitle: "Cristograma IHS",
    medalMonogram: "IHS",
    medalLatinMotto: "IN NOMINE JESU",
    patronSaintName: "Santa Maria, Mãe de Deus · São Sebastião",
    patronSaintHref: "/santos",
    artworkSrc: "/images/hero-christmas-easter.jpg",
    artworkTitle: "Luz Pascal na Basílica com Lírios Brancos",
    artworkCredit: "Acervo Visual Veritas",
    historicalContext:
      "Difundida especialmente por São Bernardino de Sena no século XV, a veneração ao Santíssimo Nome recorda a circuncisão do Senhor e a centralidade do nome de Cristo na oração cristã.",
    spiritualMeaning:
      "Iniciar o ano invocando o Nome de Jesus ensina a consagrar o tempo cotidiano à presença fiel de Deus.",
    deepeningLinks: [
      { label: "Cristologia na Árvore do Conhecimento", href: "/conhecimento/KNOW-DOC-002" },
      { label: "Central de Orações", href: "/oracoes" },
    ],
  },
  2: {
    month: 2,
    monthName: "Fevereiro",
    devotionTitle: "Sagrada Família de Nazaré",
    medalTitle: "Emblema da Sagrada Família",
    medalMonogram: "J·M·J",
    medalLatinMotto: "IESUS MARIA IOSEPH",
    patronSaintName: "São José e Nossa Senhora (Apresentação do Senhor)",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary/goz-4.jpg",
    artworkTitle: "Apresentação no Templo — Rembrandt (1631)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Marcado pela Festa da Apresentação do Senhor (2 de fevereiro) e pelo testemunho silencioso do lar de Nazaré, fevereiro convida a contemplar a santificação da vida familiar.",
    spiritualMeaning:
      "No cotidiano escondido de Nazaré, Jesus revela que o trabalho honesto, a escuta e a caridade doméstica são caminho real de santidade.",
    deepeningLinks: [
      { label: "Mistérios Gozosos no Rosário", href: "/rosario" },
      { label: "Catecismo da Igreja Católica", href: "/catecismos/CAT-001" },
    ],
  },
  3: {
    month: 3,
    monthName: "Março",
    devotionTitle: "São José, Esposo da Virgem Maria",
    medalTitle: "Medalha de São José",
    medalMonogram: "S·I",
    medalLatinMotto: "ITE AD IOSEPH",
    patronSaintName: "São José, Padroeiro da Igreja Universal",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary/goz-1.jpg",
    artworkTitle: "A Anunciação — Fra Angelico (c. 1440)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Proclamado Padroeiro da Igreja Universal pelo Beato Pio IX em 1870, São José tem sua solenidade celebrada em 19 de março, tradicionalmente no coração da Quaresma.",
    spiritualMeaning:
      "O silêncio atento, a justiça e a guarda fiel de São José inspiram confiança serena na Providência em tempos de provação.",
    deepeningLinks: [
      { label: "Enciclopédia dos Santos", href: "/santos" },
      { label: "Central de Orações", href: "/oracoes" },
    ],
  },
  4: {
    month: 4,
    monthName: "Abril",
    devotionTitle: "Santíssima Eucaristia e Mistério Pascal",
    medalTitle: "Cálice e Hóstia Pascal",
    medalMonogram: "ΑΩ",
    medalLatinMotto: "ECCE AGNUS DEI",
    patronSaintName: "São Tomás de Aquino (Doutor Eucarístico)",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary/lum-5.jpg",
    artworkTitle: "A Última Ceia — Juan de Juanes (c. 1562)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Abril costuma acolher a celebração do Tríduo Pascal e a alegria da Ressurreição, recordando a instituição da Eucaristia na Quinta-feira Santa.",
    spiritualMeaning:
      "A Eucaristia é fonte e ápice de toda a vida cristã (CIC §1324), unindo o fiel ao sacrifício redentor e à vitória pascal de Cristo.",
    deepeningLinks: [
      { label: "Sacramentos na Árvore do Conhecimento", href: "/conhecimento/KNOW-DOC-007" },
      { label: "Liturgia do Dia", href: "/liturgia" },
    ],
  },
  5: {
    month: 5,
    monthName: "Maio",
    devotionTitle: "Bem-Aventurada Virgem Maria",
    medalTitle: "Monograma Mariano",
    medalMonogram: "AM",
    medalLatinMotto: "AVE MARIA",
    patronSaintName: "Nossa Senhora de Fátima · Santa Maria",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary/goz-2.jpg",
    artworkTitle: "A Visitação — Domenico Ghirlandaio (1491)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Desde o século XVIII a tradição católica consagra maio à Mãe de Deus, destacando a oração do Santo Rosário e a memória de Nossa Senhora de Fátima (13 de maio).",
    spiritualMeaning:
      "Olhar para Maria conduz sempre a Cristo: sua humildade e prontidão ensinam o coração a dizer 'faça-se em mim segundo a tua palavra'.",
    deepeningLinks: [
      { label: "Mariologia na Árvore do Conhecimento", href: "/conhecimento/KNOW-DOC-005" },
      { label: "Santo Rosário Meditado", href: "/rosario" },
    ],
  },
  6: {
    month: 6,
    monthName: "Junho",
    devotionTitle: "Sagrado Coração de Jesus",
    medalTitle: "Sagrado Coração",
    medalMonogram: "COR",
    medalLatinMotto: "COR IESU SACRATISSIMUM",
    patronSaintName: "São José de Anchieta · Santos Pedro e Paulo",
    patronSaintHref: "/santos",
    artworkSrc: "/images/hero-pentecost.jpg",
    artworkTitle: "Luz do Cenáculo e Fogo de Caridade",
    artworkCredit: "Acervo Visual Veritas",
    historicalContext:
      "Enraizada na Patrística e difundida após as revelações a Santa Margarida Maria Alacoque no século XVII, a Solenidade do Sagrado Coração celebra-se na sexta-feira seguinte à oitava de Corpus Christi.",
    spiritualMeaning:
      "O Coração traspassado de Cristo revela o amor paciente e misericordioso de Deus, convidando à reparação e à mansidão cotidiana.",
    deepeningLinks: [
      { label: "Cristologia e Encarnação", href: "/conhecimento/KNOW-DOC-002" },
      { label: "Dives in Misericordia na Biblioteca", href: "/biblioteca/DOC-0147" },
    ],
  },
  7: {
    month: 7,
    monthName: "Julho",
    devotionTitle: "Preciosíssimo Sangue de Nosso Senhor",
    medalTitle: "Cálice da Nova Aliança",
    medalMonogram: "☧",
    medalLatinMotto: "SANGUIS CHRISTI",
    patronSaintName: "São Bento de Núrsia · Santa Maria Madalena",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary/dol-5.jpg",
    artworkTitle: "Cristo Crucificado — Diego Velázquez (1632)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Estendida à Igreja universal pelo Beato Pio IX em 1849 e celebrada na espiritualidade de São Gaspar del Búfalo, a devoção contempla o preço da redenção.",
    spiritualMeaning:
      "Recordar o dom total de Cristo na Cruz renova a gratidão pela salvação e inspira misericórdia concreta para com quem sofre.",
    deepeningLinks: [
      { label: "Mistérios Dolorosos no Rosário", href: "/rosario" },
      { label: "Central de Orações", href: "/oracoes" },
    ],
  },
  8: {
    month: 8,
    monthName: "Agosto",
    devotionTitle: "Imaculado Coração de Maria e Vocações",
    medalTitle: "Coração Imaculado",
    medalMonogram: "M",
    medalLatinMotto: "COR MARIAE IMMACULATUM",
    patronSaintName: "Santo Agostinho · Santa Dulce dos Pobres",
    patronSaintHref: "/santos/SNT-018",
    artworkSrc: "/images/rosary/glo-4.jpg",
    artworkTitle: "A Assunção da Virgem — Ticiano (1518)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Agosto reúne a Transfiguração do Senhor (6), a Assunção de Nossa Senhora (15), Santa Dulce dos Pobres (13) e Santo Agostinho (28), além de ser dedicado às vocações no Brasil (CNBB).",
    spiritualMeaning:
      "Contemplar Maria assunta ao Céu sustenta a esperança cristã e recorda que cada vocação — familiar, sacerdotal ou consagrada — nasce do amor fiel.",
    deepeningLinks: [
      { label: "Santo Agostinho de Hipona", href: "/santos/SNT-018" },
      { label: "Mariologia", href: "/conhecimento/KNOW-DOC-005" },
    ],
  },
  9: {
    month: 9,
    monthName: "Setembro",
    devotionTitle: "Nossa Senhora das Dores e Mês da Bíblia",
    medalTitle: "Códice das Escrituras",
    medalMonogram: "VD",
    medalLatinMotto: "VERBUM DOMINI",
    patronSaintName: "São Jerônimo · Santos Arcanjos",
    patronSaintHref: "/santos",
    artworkSrc: "/images/hero-ordinary.jpg",
    artworkTitle: "Scriptorium Monástico sob Luz Dourada",
    artworkCredit: "Acervo Visual Veritas",
    historicalContext:
      "Na tradição da Igreja, setembro une a memória de Nossa Senhora das Dores (15), a Exaltação da Santa Cruz (14) e, no Brasil, o Mês da Bíblia culminando em São Jerônimo (30).",
    spiritualMeaning:
      "Meditar a Sagrada Escritura junto à Igreja ilumina a consciência e transforma a leitura bíblica em oração contemplativa.",
    deepeningLinks: [
      { label: "Liturgia da Palavra", href: "/liturgia" },
      { label: "Biblioteca Católica", href: "/biblioteca" },
    ],
  },
  10: {
    month: 10,
    monthName: "Outubro",
    devotionTitle: "Santo Rosário e Nossa Senhora Aparecida",
    medalTitle: "Medalha do Santo Rosário",
    medalMonogram: "R·M",
    medalLatinMotto: "REGINA SACRATISSIMI ROSARII",
    patronSaintName: "Nossa Senhora Aparecida · Santa Teresinha · São Francisco",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary-banner.jpg",
    artworkTitle: "Santo Rosário, Manuscrito Iluminado e Rosas Brancas",
    artworkCredit: "Acervo Visual Veritas",
    historicalContext:
      "Consagrado a Nossa Senhora do Rosário (7 de outubro) e, no Brasil, marcado pela Solenidade de Nossa Senhora da Conceição Aparecida (12 de outubro), outubro convida à oração contemplativa e missionária.",
    spiritualMeaning:
      "O Rosário é escola de contemplação do rosto de Cristo com os olhos de Maria (Rosarium Virginis Mariae).",
    deepeningLinks: [
      { label: "Rezar o Santo Rosário", href: "/rosario" },
      { label: "Central de Orações e Devoções", href: "/oracoes" },
    ],
  },
  11: {
    month: 11,
    monthName: "Novembro",
    devotionTitle: "Comunhão dos Santos e Fiéis Defuntos",
    medalTitle: "Sinal da Esperança Eterna",
    medalMonogram: "PAX",
    medalLatinMotto: "REQUIEM AETERNAM",
    patronSaintName: "Todos os Santos da Igreja",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary/glo-5.jpg",
    artworkTitle: "A Coroação da Virgem — Fra Angelico (c. 1434)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Aberto pelas celebrações de Todos os Santos (1º) e Fiéis Defuntos (2) e encerrado com Cristo Rei do Universo, novembro dirige o olhar da Igreja para a vida eterna.",
    spiritualMeaning:
      "A oração pelos falecidos expressa a solidariedade da Comunhão dos Santos e a confiança firme na ressurreição prometida por Cristo.",
    deepeningLinks: [
      { label: "Enciclopédia dos Santos", href: "/santos" },
      { label: "Catecismo (CIC)", href: "/catecismos/CAT-001" },
    ],
  },
  12: {
    month: 12,
    monthName: "Dezembro",
    devotionTitle: "Imaculada Conceição e Infância de Jesus",
    medalTitle: "Medalha da Imaculada Conceição",
    medalMonogram: "M",
    medalLatinMotto: "GRATIA PLENA",
    patronSaintName: "Nossa Senhora da Conceição · Nossa Senhora de Guadalupe",
    patronSaintHref: "/santos",
    artworkSrc: "/images/rosary/goz-3.jpg",
    artworkTitle: "Adoração dos Pastores — Gerard van Honthorst (1622)",
    artworkCredit: "Domínio Público · Wikimedia Commons",
    historicalContext:
      "Dezembro une a vigilância serena do Advento, a Solenidade da Imaculada Conceição (8), a Festa de Nossa Senhora de Guadalupe (12) e o nascimento do Salvador no Natal (25).",
    spiritualMeaning:
      "A medalha mariana e o presépio recordam o silêncio fecundo da espera: Deus entra na história humana com humildade, luz e misericórdia.",
    deepeningLinks: [
      { label: "Mistérios Gozosos no Rosário", href: "/rosario" },
      { label: "Liturgia do Dia", href: "/liturgia" },
    ],
  },
};

export function getMonthlySacredArt(monthNumber: number): MonthlySacredArtInfo {
  const safeMonth =
    monthNumber >= 1 && monthNumber <= 12 ? monthNumber : new Date().getMonth() + 1;
  return MONTHLY_DEVOTIONS[safeMonth] ?? MONTHLY_DEVOTIONS[12];
}
