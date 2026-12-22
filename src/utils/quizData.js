import meta from '../data/meta.json';
import ch1 from '../data/chapters/ch1.json';
import ch2 from '../data/chapters/ch2.json';
import ch3 from '../data/chapters/ch3.json';
import ch4 from '../data/chapters/ch4.json';
import ch5 from '../data/chapters/ch5.json';
import realExams from '../data/realExams.json';
import advancedMockExam from '../data/advancedMockExam.json';
import flashcards from '../data/flashcards.json';

export const QUIZ_META = meta;
export const REAL_EXAMS = realExams;
export const ADVANCED_MOCK_EXAM = advancedMockExam;
export const FLASHCARDS = flashcards;

export const CHAPTER_QUESTIONS = {
  1: ch1,
  2: ch2,
  3: ch3,
  4: ch4,
  5: ch5,
};

export const ALL_CHAPTER_QUESTIONS = [...ch1, ...ch2, ...ch3, ...ch4, ...ch5];

export const DIFFICULTY_OPTIONS = [
  { key: 'de', label: 'Dễ', desc: 'Nhận biết khái niệm, mốc cơ bản' },
  { key: 'trung-binh', label: 'Trung bình', desc: 'Thông hiểu bản chất, phân loại' },
  { key: 'kha', label: 'Khá', desc: 'Phân biệt khái niệm gần nghĩa' },
  { key: 'kho', label: 'Khó', desc: 'Vận dụng tình huống sư phạm' },
  { key: 'rat-kho', label: 'Rất khó', desc: 'Câu hỏi tổng hợp, dễ nhầm lẫn' },
];

export const DIFFICULTY_MAP = DIFFICULTY_OPTIONS.reduce((acc, item) => {
  acc[item.key] = item;
  return acc;
}, {});

export function getDifficultyLabel(key) {
  return DIFFICULTY_MAP[key]?.label || key;
}

export function getChapterMeta(chId) {
  return meta.chapters.find((c) => c.id === Number(chId)) || meta.chapters[0];
}

export function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function computeQuizResults(questions, answersMap) {
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  const byChapter = {};

  for (const q of questions) {
    const ch = q.chapter;
    if (!byChapter[ch]) {
      byChapter[ch] = { chapter: ch, total: 0, correct: 0 };
    }
    byChapter[ch].total += 1;

    const picked = answersMap[q.id];
    if (!picked) {
      unanswered += 1;
    } else if (picked === q.answer) {
      correct += 1;
      byChapter[ch].correct += 1;
    } else {
      wrong += 1;
    }
  }

  const total = questions.length;
  const score10 = total > 0 ? Math.round((correct / total) * 100) / 10 : 0;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    total,
    correct,
    wrong,
    unanswered,
    score10,
    percent,
    byChapter: Object.values(byChapter).sort((a, b) => a.chapter - b.chapter),
  };
}
