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
    focusY: 55,
    usage: "Início · Advento e Anunciação do Senhor",
  },
  natal: {
    ...joyful[3],
    credit: joyful[3].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Gerard_van_Honthorst_-_Adoration_of_the_Shepherds_-_WGA11657.jpg",
    focusY: 54,
    usage: "Início · Tempo do Natal",
  },
  batismo: {
    ...luminous[1],
    credit: luminous[1].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Piero_della_Francesca_-_Battesimo_di_Cristo_(National_Gallery,_London).jpg",
    focusY: 43,
    usage: "Início · Batismo do Senhor",
  },
  quaresma: {
    src: "/images/liturgy/christ-in-the-desert.webp",
    title: "Cristo no deserto",
    credit: "Ivan Kramskoi · Galeria Tretiakov",
    alt: "Jesus sentado entre as pedras do deserto, com as mãos unidas ao amanhecer.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Christ_in_the_Wilderness_-_Ivan_Kramskoy_-_Google_Cultural_Institute.jpg",
    focusY: 36,
    usage: "Início · Quaresma",
  },
  ramos: {
    src: "/images/liturgy/entry-into-jerusalem.webp",
    title: "A entrada de Cristo em Jerusalém",
    credit: "Giotto · Capela dos Scrovegni",
    alt: "Jesus entra em Jerusalém montado num jumento enquanto a multidão o acolhe com ramos.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Giotto_di_Bondone_-_No._26_Scenes_from_the_Life_of_Christ_-_10._Entry_into_Jerusalem_-_WGA09206.jpg",
    focusY: 48,
    usage: "Início · Domingo de Ramos",
  },
  ceia: {
    ...luminous[5],
    credit: luminous[5].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:%C3%9Altima_Cena_-_Juan_de_Juanes.jpg",
    focusY: 48,
    usage: "Início · Quinta-feira Santa",
  },
  crucificacao: {
    ...sorrowful[5],
    credit: sorrowful[5].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Cristo_crucificado.jpg",
    focusY: 13,
    usage: "Início · Sexta-feira Santa e Exaltação da Santa Cruz",
  },
  pascoa: {
    ...glorious[1],
    credit: glorious[1].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Piero_della_Francesca_-_Resurrection_-_WGA17609.jpg",
    focusY: 33,
    usage: "Início · Vigília Pascal e Tempo Pascal",
  },
  ascensao: {
    ...glorious[2],
    credit: glorious[2].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Giotto_di_Bondone_-_No._38_Scenes_from_the_Life_of_Christ_-_22._Ascension_-_WGA09226.jpg",
    focusY: 3,
    usage: "Início · Ascensão do Senhor",
  },
  pentecostes: {
    ...glorious[3],
    credit: glorious[3].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:El_Greco_006.jpg",
    focusY: 20,
    usage: "Início · Pentecostes",
  },
  transfiguracao: {
    ...luminous[4],
    credit: luminous[4].artist,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Raphael_-_The_Transfiguration_-_Google_Art_Project.jpg",
    focusY: 5,
    usage: "Início · Transfiguração do Senhor",
  },
  saoFrancisco: {
    src: "/images/liturgy/saint-francis-in-the-desert.webp",
    title: "São Francisco no deserto",
    credit: "Giovanni Bellini · The Frick Collection",
    alt: "São Francisco abre as mãos diante da luz num vale rochoso.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Giovanni_Bellini_-_Saint_Francis_in_the_Desert_-_Google_Art_Project.jpg",
    focusY: 65,
    usage: "Início · São Francisco de Assis",
  },
  imaculada: {
    src: "/images/liturgy/immaculate-conception.webp",
    title: "A Imaculada Conceição do Escorial",
    credit: "Bartolomé Esteban Murillo · Museu do Prado",
    alt: "Maria, vestida de branco e azul, leva as mãos unidas ao peito.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:La_Inmaculada_del_Escorial_(Bartolom%C3%A9_Esteban_Murillo).jpg",
    focusY: 9,
    usage: "Início · Imaculada Conceição",
  },
  loreto: {
    src: "/images/liturgy/madonna-di-loreto.webp",
    title: "Nossa Senhora de Loreto",
    credit: "Caravaggio · Basílica de Sant’Agostino",
    alt: "Maria segura o Menino Jesus junto a uma porta iluminada.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Madonna_di_Loreto-Caravaggio_(c.1604-6).jpg",
    focusY: 12,
    usage: "Início · Nossa Senhora de Loreto",
  },
  comum: {
    src: "/images/liturgy/calling-of-the-apostles.webp",
    title: "O chamado de Pedro e André",
    credit: "Duccio di Buoninsegna · National Gallery of Art",
    alt: "À beira do lago, Jesus chama Pedro e André, que recolhem as redes no barco.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Duccio_di_Buoninsegna,_The_Calling_of_the_Apostles_Peter_and_Andrew,_1308-1311,_NGA_282.jpg",
    focusY: 39,
    usage: "Início · Tempo Comum",
  },
} satisfies Record<string, LiturgicalArtwork>;
