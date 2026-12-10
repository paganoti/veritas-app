import { ROSARY_MYSTERY_ARTWORK } from "@/config/rosary-artwork";
import type { LiturgicalDayInfo } from "@/types/veritas";

type LiturgicalArtwork = LiturgicalDayInfo["heroArtwork"] & { usage: string };

const joyful = ROSARY_MYSTERY_ARTWORK["ROS-GOZ"];
const luminous = ROSARY_MYSTERY_ARTWORK["ROS-LUM"];
const sorrowful = ROSARY_MYSTERY_ARTWORK["ROS-DOL"];
const glorious = ROSARY_MYSTERY_ARTWORK["ROS-GLO"];

export const LITURGICAL_ARTWORK = {
  advento: {
    src: "/images/liturgy/annunciation.webp",
    title: "A Anunciação",
    credit: "Fra Angelico · Museu do Prado",
    alt: "O anjo Gabriel se inclina diante de Maria sob o pórtico azul e dourado.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:LaAnunciacion.FraAngelico.jpg",
    usage: "Início · Advento",
  },
  natal: {
    ...joyful[3],
    credit: joyful[3].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Gerard_van_Honthorst_-_Adoration_of_the_Shepherds_-_WGA11657.jpg",
    usage: "Início · Tempo do Natal",
  },
  quaresma: {
    src: "/images/liturgy/christ-in-the-desert.webp",
    title: "Cristo no deserto",
    credit: "Ivan Kramskoi · Galeria Tretiakov",
    alt: "Jesus sentado entre as pedras do deserto, com as mãos unidas ao amanhecer.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Christ_in_the_Wilderness_-_Ivan_Kramskoy_-_Google_Cultural_Institute.jpg",
    usage: "Início · Quaresma",
  },
  ceia: {
    ...luminous[5],
    credit: luminous[5].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:%C3%9Altima_Cena_-_Juan_de_Juanes.jpg",
    usage: "Início · Quinta-feira Santa",
  },
  crucificacao: {
    ...sorrowful[5],
    credit: sorrowful[5].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Cristo_crucificado.jpg",
    usage: "Início · Sexta-feira Santa",
  },
  pascoa: {
    ...glorious[1],
    credit: glorious[1].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Piero_della_Francesca_-_Resurrection_-_WGA17609.jpg",
    usage: "Início · Vigília Pascal e Tempo Pascal",
  },
  pentecostes: {
    ...glorious[3],
    credit: glorious[3].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Greco_006.jpg",
    usage: "Início · Pentecostes",
  },
  comum: {
    src: "/images/liturgy/calling-of-the-apostles.webp",
    title: "O chamado de Pedro e André",
    credit: "Duccio di Buoninsegna · National Gallery of Art",
    alt: "À beira do lago, Jesus chama Pedro e André, que recolhem as redes no barco.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Duccio_di_Buoninsegna,_The_Calling_of_the_Apostles_Peter_and_Andrew,_1308-1311,_NGA_282.jpg",
    usage: "Início · Tempo Comum",
  },
} satisfies Record<string, LiturgicalArtwork>;
