
export type StatsPayload = {
  passage_id: string | null;
  title: string;
  wpm: number;
  raw_wpm: number;
  accuracy: number;
  duration_s: number;
  correct_words: number;
  correct_characters: number;
  incorrect_characters: number;
};
export type StatsResponse = {
  message: string;
  stats: StatsPayload;
};


// Keys must match the json tags on models.ProfileResponse in Go.
