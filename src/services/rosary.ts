import type { RosarySet } from "@/types/veritas";

export type RosarySetCode = "ROS-GOZ" | "ROS-LUM" | "ROS-DOL" | "ROS-GLO";

/**
 * Distribuição semanal habitual conforme a Carta Apostólica Rosarium Virginis Mariae (2002):
 * - Segunda e Sábado: Mistérios Gozosos
 * - Terça e Sexta: Mistérios Dolorosos
 * - Quarta e Domingo: Mistérios Gloriosos
 * - Quinta: Mistérios Luminosos
 */
export function getRecommendedRosarySetId(weekdayIndex: number): RosarySetCode {
  switch (weekdayIndex) {
    case 1: // Segunda-feira
    case 6: // Sábado
      return "ROS-GOZ";
    case 2: // Terça-feira
    case 5: // Sexta-feira
      return "ROS-DOL";
    case 4: // Quinta-feira
      return "ROS-LUM";
    case 0: // Domingo
    case 3: // Quarta-feira
    default:
      return "ROS-GLO";
  }
}

export interface RosaryStep {
  index: number;
  phase: "abertura" | "misterio" | "encerramento";
  mysteryPosition?: number;
  beadType: "cross" | "large" | "small" | "medal";
  hailMaryIndex?: number; // 1..10 dentro da dezena
  title: string;
  prayerName: string;
  instruction: string;
}

export function buildRosarySteps(set: RosarySet): RosaryStep[] {
  const steps: RosaryStep[] = [];
  let idx = 0;

  steps.push({
    index: idx++,
    phase: "abertura",
    beadType: "cross",
    title: "Sinal da Cruz e Oferecimento",
    prayerName: "Sinal da Cruz e Creio (Símbolo dos Apóstolos)",
    instruction:
      "Pelo sinal da Santa Cruz, livrai-nos Deus, Nosso Senhor, dos nossos inimigos. Professe o Símbolo dos Apóstolos segurando o crucifixo.",
  });
  steps.push({
    index: idx++,
    phase: "abertura",
    beadType: "large",
    title: "Pelas intenções do Santo Padre",
    prayerName: "Pai Nosso",
    instruction: "Reze um Pai Nosso na primeira conta grande.",
  });
  for (let i = 1; i <= 3; i++) {
    const virtues = ["Fé", "Esperança", "Caridade"];
    steps.push({
      index: idx++,
      phase: "abertura",
      beadType: "small",
      title: `Abertura — ${i}ª Ave-Maria (${virtues[i - 1]})`,
      prayerName: "Ave-Maria",
      instruction: `Pelo aumento da virtude teologal da ${virtues[i - 1]}.`,
    });
  }
  steps.push({
    index: idx++,
    phase: "abertura",
    beadType: "large",
    title: "Doxologia inicial",
    prayerName: "Glória ao Pai",
    instruction: "Glória ao Pai, ao Filho e ao Espírito Santo.",
  });

  for (const mystery of set.mysteries) {
    steps.push({
      index: idx++,
      phase: "misterio",
      mysteryPosition: mystery.position,
      beadType: "large",
      title: `${mystery.position}º Mistério — ${mystery.name}`,
      prayerName: "Anúncio do Mistério e Pai Nosso",
      instruction: `Contemple o mistério (${mystery.biblical_reference}) e reze o Pai Nosso.`,
    });

    for (let hm = 1; hm <= 10; hm++) {
      steps.push({
        index: idx++,
        phase: "misterio",
        mysteryPosition: mystery.position,
        beadType: "small",
        hailMaryIndex: hm,
        title: `${mystery.position}º Mistério — ${hm}ª Ave-Maria`,
        prayerName: "Ave-Maria",
        instruction: `Medite silenciosamente: ${mystery.spiritual_explanation}`,
      });
    }

    steps.push({
      index: idx++,
      phase: "misterio",
      mysteryPosition: mystery.position,
      beadType: "large",
      title: `Encerramento do ${mystery.position}º Mistério`,
      prayerName: "Glória ao Pai e Jaculatória de Fátima",
      instruction:
        "Glória ao Pai, ao Filho e ao Espírito Santo. Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno...",
    });
  }

  steps.push({
    index: idx++,
    phase: "encerramento",
    beadType: "medal",
    title: "Agradecimento e Salve Rainha",
    prayerName: "Infinitas graças vos damos & Salve Rainha",
    instruction:
      "Conclua com o agradecimento, a Salve Rainha e o Sinal da Cruz final.",
  });

  return steps;
}
