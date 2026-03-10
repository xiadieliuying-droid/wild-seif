import { Animal } from "./constants";

export interface TestResult {
  id: string;
  timestamp: number;
  nickname: string;
  scores: { [key: string]: number };
  mainAnimalId: string;
  subAnimalId: string;
  consistency: number;
}

export function calculateScores(answers: { [questionId: number]: number }, questions: any[]) {
  const dimensionScores: { [key: string]: number } = { A: 5, B: 5, C: 5, D: 5, E: 5 };
  const counts: { [key: string]: number } = { A: 0, B: 0, C: 0, D: 0, E: 0 };

  Object.entries(answers).forEach(([qId, optIdx]) => {
    const question = questions.find((q) => q.id === parseInt(qId));
    if (question) {
      const option = question.options[optIdx];
      Object.entries(option.scores).forEach(([dim, score]) => {
        dimensionScores[dim] += score as number;
        counts[dim]++;
      });
    }
  });

  // Normalize to 0-10 range
  Object.keys(dimensionScores).forEach((dim) => {
    dimensionScores[dim] = Math.max(0, Math.min(10, dimensionScores[dim]));
  });

  return dimensionScores;
}

export function matchAnimals(userScores: { [key: string]: number }, animals: Animal[]) {
  const similarities = animals.map((animal) => {
    let diff = 0;
    Object.keys(userScores).forEach((dim) => {
      diff += Math.pow(userScores[dim] - (animal.traits as any)[dim], 2);
    });
    const distance = Math.sqrt(diff);
    // Similarity: 1 / (1 + distance)
    return { id: animal.id, similarity: 1 / (1 + distance) };
  });

  similarities.sort((a, b) => b.similarity - a.similarity);
  return similarities;
}

export function saveResult(result: TestResult) {
  const history = getHistory();
  history.unshift(result);
  localStorage.setItem("wildself_history", JSON.stringify(history.slice(0, 50)));
}

export function getHistory(): TestResult[] {
  const data = localStorage.getItem("wildself_history");
  return data ? JSON.parse(data) : [];
}
