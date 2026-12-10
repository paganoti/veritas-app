import type { RosarySetCode } from "@/services/rosary";

export interface RosaryArtworkMeta {
  src: string;
  title: string;
  artist: string;
  license: string;
  alt: string;
}

/**
 * Mapeamento das 20 pinturas sacras clássicas em domínio público (Wikimedia Commons / PD-Art)
 * correspondentes a cada um dos 20 Mistérios do Santo Rosário catalogados em
 * veritas-research/prayers/rosary-mysteries.json.
 */
export const ROSARY_MYSTERY_ARTWORK: Record<
  RosarySetCode,
  Record<number, RosaryArtworkMeta>
> = {
  "ROS-GOZ": {
    1: {
      src: "/images/rosary/goz-1.jpg",
      title: "A Anunciação",
      artist: "Fra Angelico (c. 1440)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura clássica de Fra Angelico representando a Anunciação do Arcanjo Gabriel a Nossa Senhora",
    },
    2: {
      src: "/images/rosary/goz-2.jpg",
      title: "A Visitação",
      artist: "Domenico Ghirlandaio (1491)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura renascentista de Domenico Ghirlandaio representando a Visitação de Maria a Santa Isabel",
    },
    3: {
      src: "/images/rosary/goz-3.jpg",
      title: "Adoração dos Pastores",
      artist: "Gerard van Honthorst (1622)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura barroca de Gerard van Honthorst retratando o Nascimento de Jesus em Belém adorado pelos pastores",
    },
    4: {
      src: "/images/rosary/goz-4.jpg",
      title: "Apresentação no Templo",
      artist: "Rembrandt van Rijn (1631)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura de Rembrandt representando a Apresentação do Menino Jesus no Templo com Simeão",
    },
    5: {
      src: "/images/rosary/goz-5.jpg",
      title: "Cristo entre os Doutores",
      artist: "Albrecht Dürer (1506)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura de Albrecht Dürer representando o Encontro do Menino Jesus entre os doutores no Templo",
    },
  },
  "ROS-LUM": {
    1: {
      src: "/images/rosary/lum-1.jpg",
      title: "O Batismo de Cristo",
      artist: "Piero della Francesca (c. 1450)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura renascentista de Piero della Francesca retratando o Batismo de Jesus no Rio Jordão",
    },
    2: {
      src: "/images/rosary/lum-2.jpg",
      title: "As Bodas de Caná",
      artist: "Giotto di Bondone (c. 1305)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Afresco clássico de Giotto retratando as Bodas de Caná e o primeiro sinal de Jesus",
    },
    3: {
      src: "/images/rosary/lum-3.jpg",
      title: "O Sermão da Montanha",
      artist: "Fra Angelico (c. 1442)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Afresco de Fra Angelico representando Jesus anunciando o Reino de Deus no Sermão da Montanha",
    },
    4: {
      src: "/images/rosary/lum-4.jpg",
      title: "A Transfiguração",
      artist: "Rafael Sanzio (1520)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura renascentista de Rafael representando a Transfiguração de Jesus no Monte Tabor",
    },
    5: {
      src: "/images/rosary/lum-5.jpg",
      title: "A Última Ceia",
      artist: "Juan de Juanes (c. 1562)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura de Juan de Juanes retratando a Instituição da Santíssima Eucaristia na Última Ceia",
    },
  },
  "ROS-DOL": {
    1: {
      src: "/images/rosary/dol-1.jpg",
      title: "A Agonia no Horto",
      artist: "Andrea Mantegna (c. 1455)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura renascentista de Andrea Mantegna retratando a Agonia de Jesus no Horto das Oliveiras",
    },
    2: {
      src: "/images/rosary/dol-2.jpg",
      title: "A Flagelação de Cristo",
      artist: "Caravaggio (1607)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura barroca de Caravaggio retratando a Flagelação de Nosso Senhor Jesus Cristo",
    },
    3: {
      src: "/images/rosary/dol-3.jpg",
      title: "Ecce Homo",
      artist: "Antonio Ciseri (1871)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura clássica de Antonio Ciseri representando Jesus coroado de espinhos apresentado ao povo",
    },
    4: {
      src: "/images/rosary/dol-4.jpg",
      title: "Cristo Carregando a Cruz",
      artist: "Ticiano Vecellio (c. 1565)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura de Ticiano representando Jesus carregando a Cruz a caminho do Calvário",
    },
    5: {
      src: "/images/rosary/dol-5.jpg",
      title: "Cristo Crucificado",
      artist: "Diego Velázquez (1632)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura barroca de Diego Velázquez retratando a Crucificação e Morte de Jesus",
    },
  },
  "ROS-GLO": {
    1: {
      src: "/images/rosary/glo-1.jpg",
      title: "A Ressurreição",
      artist: "Piero della Francesca (c. 1463)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Afresco renascentista de Piero della Francesca retratando a Ressurreição de Nosso Senhor",
    },
    2: {
      src: "/images/rosary/glo-2.jpg",
      title: "A Ascensão de Cristo",
      artist: "Giotto di Bondone (c. 1305)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Afresco de Giotto representando a Ascensão de Jesus ao Céu diante dos Apóstolos",
    },
    3: {
      src: "/images/rosary/glo-3.jpg",
      title: "Pentecostes",
      artist: "El Greco (c. 1600)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura maneirista de El Greco representando a Vinda do Espírito Santo sobre Maria e os Apóstolos",
    },
    4: {
      src: "/images/rosary/glo-4.jpg",
      title: "A Assunção da Virgem",
      artist: "Ticiano Vecellio (1518)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura renascentista de Ticiano representando a Assunção de Nossa Senhora ao Céu",
    },
    5: {
      src: "/images/rosary/glo-5.jpg",
      title: "A Coroação da Virgem",
      artist: "Gentile da Fabriano (c. 1420)",
      license: "Domínio Público (PD-Art · Wikimedia Commons)",
      alt: "Pintura de Gentile da Fabriano representando a Coroação de Nossa Senhora como Rainha do Céu e da Terra",
    },
  },
};

/**
 * Pintura representativa principal de cada conjunto (exibida nos 4 cartões de seleção).
 */
export const ROSARY_SET_COVER_ARTWORK: Record<
  RosarySetCode,
  { shortLabel: string; artwork: RosaryArtworkMeta }
> = {
  "ROS-GOZ": {
    shortLabel: "Gozosos",
    artwork: ROSARY_MYSTERY_ARTWORK["ROS-GOZ"][1],
  },
  "ROS-LUM": {
    shortLabel: "Luminosos",
    artwork: ROSARY_MYSTERY_ARTWORK["ROS-LUM"][4],
  },
  "ROS-DOL": {
    shortLabel: "Dolorosos",
    artwork: ROSARY_MYSTERY_ARTWORK["ROS-DOL"][5],
  },
  "ROS-GLO": {
    shortLabel: "Gloriosos",
    artwork: ROSARY_MYSTERY_ARTWORK["ROS-GLO"][1],
  },
};

export function getMysteryArtwork(
  setId: string,
  position: number
): RosaryArtworkMeta {
  const safeSet = (
    setId in ROSARY_MYSTERY_ARTWORK ? setId : "ROS-GOZ"
  ) as RosarySetCode;
  return (
    ROSARY_MYSTERY_ARTWORK[safeSet][position] ??
    ROSARY_MYSTERY_ARTWORK["ROS-GOZ"][1]
  );
}
