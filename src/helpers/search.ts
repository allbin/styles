/** Text an item is found by. Missing values are skipped. */
export type SearchableText = string | null | undefined;

const MIN_INFIX_TERM_LENGTH = 3;
const MIN_TYPO_TERM_LENGTH = 5;

// Letters that NFD does not decompose, so stripping marks leaves them as is.
const FOLDED_LETTERS: Record<string, string> = {
  æ: 'ae',
  ø: 'o',
  œ: 'oe',
  ß: 'ss',
  ł: 'l',
  đ: 'd',
};

/** Lowercase words without diacritics: "Åsa-Lena Bjørk" → asa, lena, bjork. */
const toSearchWords = (text: string): string[] =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[æøœßłđ]/g, (letter) => FOLDED_LETTERS[letter])
    .match(/[\p{L}\p{N}]+/gu) ?? [];

/** A field's words plus all of them joined, so "annakarin" finds Anna-Karin. */
const toIndexWords = (text: string): string[] => {
  const words = toSearchWords(text);
  return words.length > 1 ? [...words, words.join('')] : words;
};

const matchesExactly = (term: string, word: string): boolean =>
  word.startsWith(term) ||
  (term.length >= MIN_INFIX_TERM_LENGTH && word.includes(term));

/**
 * True when `term` is one edit away from a prefix of `word`: "samual",
 * "samuuel" and "samul" all find samuel, "nislson" finds nilsson.
 */
const isOneEditFromPrefix = (term: string, word: string): boolean => {
  let i = 0;
  while (i < term.length && term[i] === word[i]) {
    i++;
  }
  if (i === term.length) {
    return true;
  }
  const rest = term.slice(i + 1);
  return (
    word.startsWith(rest, i + 1) || // one letter wrong
    word.startsWith(rest, i) || // one letter too many
    word.startsWith(term.slice(i), i + 1) || // one letter missing
    (term[i] === word[i + 1] && // two letters swapped
      term[i + 1] === word[i] &&
      word.startsWith(term.slice(i + 2), i + 2))
  );
};

const matchesWithTypo = (term: string, word: string): boolean =>
  matchesExactly(term, word) ||
  (term.length >= MIN_TYPO_TERM_LENGTH && isOneEditFromPrefix(term, word));

/**
 * Indexes `items` once and returns a function that filters them by a query.
 *
 * The query is split into terms, and an item matches when every term matches
 * a word of its text, in any field and any order, so "sam o" finds Samuel
 * Olsson. Case and diacritics are ignored. Terms of one or two characters
 * match the start of a word, longer ones match anywhere in it. Only when no
 * item matches does a second pass allow one typo in terms of five or more
 * characters, so a query that matches as typed does not also list near misses.
 *
 * Items keep their input order. A query without terms returns `items`.
 */
export const createSearch = <T>(
  items: T[],
  getSearchText: (item: T) => SearchableText[],
) => {
  const index = items.map((item) => ({
    item,
    words: getSearchText(item).flatMap((text) =>
      text ? toIndexWords(text) : [],
    ),
  }));

  const filter = (
    terms: string[],
    matches: (term: string, word: string) => boolean,
  ): T[] =>
    index
      .filter(({ words }) =>
        terms.every((term) => words.some((word) => matches(term, word))),
      )
      .map(({ item }) => item);

  return (query: string): T[] => {
    const terms = toSearchWords(query);
    if (terms.length === 0) {
      return items;
    }
    const exactMatches = filter(terms, matchesExactly);
    return exactMatches.length > 0
      ? exactMatches
      : filter(terms, matchesWithTypo);
  };
};
