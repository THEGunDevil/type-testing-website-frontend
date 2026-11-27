// CREATE TABLE test_results (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     passage_id UUID REFERENCES passages(id) ON DELETE SET NULL,
//     title TEXT NOT NULL,
//     wpm REAL NOT NULL CHECK (wpm >= 0),
//     raw_wpm REAL NOT NULL CHECK (raw_wpm >= 0),
//     accuracy REAL NOT NULL CHECK (accuracy BETWEEN 0 AND 100),
//     duration_s INT NOT NULL CHECK (duration_s > 0),
//     correct_words INT NOT NULL DEFAULT 0,
//     correct_characters INT NOT NULL DEFAULT 0,
//     incorrect_characters INT NOT NULL DEFAULT 0,
//     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
// );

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
