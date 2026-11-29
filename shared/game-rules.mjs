// Shared by the editor and the server. Prices are USD cents, before checkout taxes.
export const GAME_PLANS = {
  basic: { questions: 8, updates: 2, days: 30, participants: 100 },
  vip: { questions: 12, updates: 4, days: 120, participants: 600 },
};
export const EXTRA_UPDATE = 1900;
export const EXTRA_QUESTION = 900;
// Longest English demo fields, rounded up with 10% headroom. See docs/game-editor.md.
export const SCRIPT_LIMITS = { title: 51, opening: 280, ending: 307, question: 97, option: 32, reveal: 215, transition: 26 };
export const QUESTION_TYPES = { text: 'Text Question', media: 'Photo/Video Question', song: 'Song Question (YouTube Reveal)', 'movie-ghost': 'Movie Ghosts (before and after photos)' };
export const MAX_GAME_QUESTIONS = 100;
export const dollars = cents => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;
export const length = value => Array.from(String(value || '')).length;
export function quoteUpdate(game, questionCount) {
  const plan = GAME_PLANS[game.package];
  if (!plan || !Number.isInteger(questionCount) || questionCount < 1 || questionCount > MAX_GAME_QUESTIONS) throw new Error('Invalid question count.');
  const extraQuestions = Math.max(0, questionCount - plan.questions - (game.extraQuestionSlots || 0));
  const extraUpdate = game.updatesUsed >= plan.updates;
  return { extraQuestions, extraUpdate, questionCents: extraQuestions * EXTRA_QUESTION, updateCents: extraUpdate ? EXTRA_UPDATE : 0, totalCents: extraQuestions * EXTRA_QUESTION + (extraUpdate ? EXTRA_UPDATE : 0) };
}
export function youtubeId(value) {
  if (/^[A-Za-z0-9_-]{11}$/.test(value || '')) return value;
  try {
    const u = new URL(value), host = u.hostname.toLowerCase().replace(/^www\./, '');
    const id = host === 'youtu.be' ? u.pathname.split('/')[1] : ['youtube.com','m.youtube.com'].includes(host) ? (u.searchParams.get('v') || u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1]) : '';
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : '';
  } catch { return ''; }
}
export function validateScript(input) {
  if (!input || typeof input !== 'object') throw new Error('Missing game script.');
  const text = (value, key, label, required = true) => {
    if (typeof value !== 'string' || (required && !value.trim()) || length(value) > SCRIPT_LIMITS[key]) throw new Error(`${label}: enter ${required ? '1 to ' : 'up to '}${SCRIPT_LIMITS[key]} characters.`);
    return value.trim();
  };
  const media = (value, label, required = true) => {
    if (!value && !required) return '';
    if (typeof value !== 'string' || value.length > 2048) throw new Error(`${label}: choose a file or enter an HTTPS URL.`);
    // Uploaded assets are private, authenticated URLs in our own media store.
    if (/^\/api\/game-media\?/.test(value)) return value;
    let u; try { u = new URL(value); } catch { throw new Error(`${label}: enter an HTTPS URL.`); }
    if (u.protocol !== 'https:' || u.username || u.password) throw new Error(`${label}: enter an HTTPS URL.`);
    return u.href;
  };
  if (!Array.isArray(input.questions) || !input.questions.length || input.questions.length > MAX_GAME_QUESTIONS) throw new Error(`A game needs 1 to ${MAX_GAME_QUESTIONS} questions.`);
  const ids = new Set();
  return {
    title: text(input.title, 'title', 'Game name'),
    opening: text(input.opening, 'opening', 'Opening'),
    ending: text(input.ending, 'ending', 'Ending'),
    questions: input.questions.map((q, i) => {
      const label = `Question ${i + 1}`;
      if (!q || !Object.hasOwn(QUESTION_TYPES, q.type) || !/^[a-zA-Z0-9_-]{1,80}$/.test(q.id) || ids.has(q.id)) throw new Error(`${label}: invalid question type or ID.`);
      ids.add(q.id);
      if (!Array.isArray(q.options) || q.options.length !== 4 || !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) throw new Error(`${label}: provide four answers and select the correct one.`);
      const options = q.options.map(v => text(v, 'option', `${label} answer`));
      if (new Set(options.map(v => v.toLowerCase())).size !== 4) throw new Error(`${label}: answers must be different.`);
      const out = { id:q.id, type:q.type, question:text(q.question,'question',label), options, correct:q.correct, reveal:text(q.reveal,'reveal',`${label} reveal`), transition:text(q.transition || '', 'transition', `${label} transition`, false) };
      if (q.type === 'media') {
        if (!['image','video'].includes(q.mediaType)) throw new Error(`${label}: choose a photo or video.`);
        Object.assign(out, {mediaType:q.mediaType, mediaUrl:media(q.mediaUrl, label)});
      }
      if (q.type === 'movie-ghost') Object.assign(out, {imageUrl:media(q.imageUrl, `${label} before photo`), originalImageUrl:media(q.originalImageUrl, `${label} after photo`)});
      if (q.type === 'song') {
        const id = youtubeId(q.youtubeUrl);
        if (!id || !Number.isFinite(q.startTime) || q.startTime < 0 || q.startTime > 86400) throw new Error(`${label}: enter a YouTube link and a start time in seconds.`);
        Object.assign(out, {youtubeUrl:`https://www.youtube.com/watch?v=${id}`, startTime:q.startTime});
      }
      return out;
    }),
  };
}
