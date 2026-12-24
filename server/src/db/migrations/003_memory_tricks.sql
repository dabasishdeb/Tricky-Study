CREATE TABLE IF NOT EXISTS memory_tricks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  flashcard_id UUID NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
  technique TEXT NOT NULL CHECK (technique IN ('rhyme', 'acronym', 'story', 'visual', 'none')),
  content TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('en', 'bn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_memory_tricks_user_id ON memory_tricks(user_id);
