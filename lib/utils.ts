
export const loopString = (str: string): string[] => {
  const stringArr: string[] = [];
  for (const s of str) {
    stringArr.push(s);
  }
  return stringArr;
};

export const matchThroughArrayOfTypedStrings = (
  arrOfStr: string[], // Target letters array
  v: string,          // Last typed individual character
  i: number,          // Index of the last typed character
): boolean => {
  // Array boundary validation check
  if (i < 0 || i >= arrOfStr.length) return false;

  // Shudhu matro target array-er oi specific index-er letter-er sathe current type kora letter check hocche
  return arrOfStr[i] === v;
};
export const proccessedTextData = (text: string): string[] => {
  const cleanText = text
    .replace(/_/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

  const words = cleanText.split(" ");
  const practiceTexts: string[] = [];

  for (let i = 0; i < words.length; i += 300) {
    const practiceText = words
      .slice(i, i + 300)
      .join(" ");

    practiceTexts.push(practiceText);
  }

  return practiceTexts;
};

export const contentSize = (content: string): string => {
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];

  const bytes = new TextEncoder().encode(content).length;

  if (bytes === 0) return "0 Bytes";
  if (bytes < k) return `${bytes} Bytes`;

  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  const truncated = Math.floor(value * 100) / 100;

  return `${truncated.toFixed(2)} ${sizes[i]}`;
};
export type Chunk = {
  letters: string[];
  typed: string[];
};

/* ---------------- Pure helpers (no React) ---------------- */

// A word counts only if it was fully typed AND every letter is right
function countCorrectWords({ letters, typed }: Chunk): number {
  let count = 0;
  let start = 0;

  while (start < letters.length) {
    // Find where this word ends (next space or end of passage)
    let end = start;
    while (end < letters.length && letters[end] !== " ") end++;

    const hasLetters = end > start;
    const fullyTyped = typed.length >= end;
    const allCorrect = letters
      .slice(start, end)
      .every((letter, i) => typed[start + i] === letter);

    if (hasLetters && fullyTyped && allCorrect) count++;

    start = end + 1; // skip the space
  }

  return count;
}
export function calculateStats(chunks: Chunk[]) {
  let correct = 0;
  let incorrect = 0;
  let correctWords = 0;

  for (const chunk of chunks) {
    chunk.typed.forEach((char, i) => {
      if (char === chunk.letters[i]) correct++;
      else incorrect++;
    });
    correctWords += countCorrectWords(chunk);
  }

  return { correct, incorrect, correctWords };
}