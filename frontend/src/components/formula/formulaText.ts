/**
 * Display helpers for the Formula Lab. Nothing here evaluates a formula — parsing,
 * validation and iteration happen on the server (backend/formula). These helpers
 * only map server error positions back to the user's text, colour tokens for
 * display, check parameter names and pick a sensible initial view.
 */
import type { ViewLike } from '../../lib/view';

/** Same replacements, in the same order, as backend/formula/parser.py::normalize. */
const REPLACE: [string, string][] = [['·', '*'], ['×', '*'], ['−', '-'], ['÷', '/'], ['²', '^2'], ['³', '^3'], ['**', '^']];

const isSpace = (ch: string) => /\s/.test(ch);

/**
 * Normalise like the server and keep, for every character of the normalised text,
 * the index of the source character it came from. `map[text.length]` is the source
 * index just after the expression.
 */
export function normalizeWithMap(src: string): { text: string; map: number[] } {
  let chars: { ch: string; at: number }[] = Array.from(src).reduce<{ ch: string; at: number }[]>((acc, ch) => {
    const at = acc.length ? acc[acc.length - 1].at + acc[acc.length - 1].ch.length : 0;
    acc.push({ ch, at });
    return acc;
  }, []);
  const strip = (arr: typeof chars) => {
    let a = 0;
    let b = arr.length;
    while (a < b && isSpace(arr[a].ch)) a += 1;
    while (b > a && isSpace(arr[b - 1].ch)) b -= 1;
    return arr.slice(a, b);
  };
  chars = strip(chars);
  for (const [from, to] of REPLACE) {
    const fromChars = Array.from(from);
    const out: typeof chars = [];
    for (let i = 0; i < chars.length; ) {
      if (fromChars.every((c, k) => chars[i + k]?.ch === c)) {
        for (const c of Array.from(to)) out.push({ ch: c, at: chars[i].at });
        i += fromChars.length;
      } else {
        out.push(chars[i]);
        i += 1;
      }
    }
    chars = out;
  }
  const eq = chars.findIndex((c) => c.ch === '=');
  if (eq >= 0) chars = chars.slice(eq + 1);
  chars = strip(chars);
  const last = chars[chars.length - 1];
  const endAt = last ? last.at + last.ch.length : src.trimEnd().length;
  return { text: chars.map((c) => c.ch).join(''), map: [...chars.map((c) => c.at), endAt] };
}

/** Source index (UTF-16) of a server error position, clamped to the text. */
export function sourceIndex(src: string, position: number | null | undefined): number | null {
  if (position === null || position === undefined || !Number.isFinite(position) || position < 0) return null;
  const { map } = normalizeWithMap(src);
  const p = Math.min(Math.floor(position), map.length - 1);
  return Math.min(map[p] ?? src.length, src.length);
}

// ------------------------------------------------------------------ token colouring

export type TokenKind = 'var' | 'param' | 'fn' | 'const' | 'num' | 'op' | 'paren' | 'space' | 'other';
export interface Token { text: string; kind: TokenKind }

export function tokenize(src: string, functions: string[], constants: string[], variables: string[], params: string[]): Token[] {
  const fn = new Set(functions);
  const cs = new Set(constants);
  const vs = new Set(variables);
  const ps = new Set(params);
  const re = /(\s+)|(\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?i?|([A-Za-z_][A-Za-z0-9_]*)|([()])|([+\-*/^,=·×−÷²³])|(.)/gu;
  const out: Token[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const text = m[0];
    let kind: TokenKind = 'other';
    if (m[1]) kind = 'space';
    else if (m[2] !== undefined) kind = 'num';
    else if (m[3]) {
      const n = m[3].toLowerCase();
      kind = fn.has(n) ? 'fn' : cs.has(n) ? 'const' : vs.has(n) ? 'var' : ps.has(n) ? 'param' : 'other';
    } else if (m[4]) kind = 'paren';
    else if (m[5]) kind = 'op';
    out.push({ text, kind });
  }
  return out;
}

// ------------------------------------------------------------------ parameters

export const PARAM_NAME = /^[a-z][a-z0-9_]{0,15}$/;
export const MAX_PARAMS = 8;
export const FALLBACK_RESERVED = [
  'sin', 'cos', 'tan', 'sinh', 'cosh', 'tanh', 'exp', 'log', 'sqrt', 'abs', 'conj', 're', 'im', 'arg', 'recip', 'pow',
  'i', 'pi', 'e', 'z', 'c', 'pixel'
];

/** i18n key of the problem with a new parameter name, or null when it is acceptable. */
export function paramNameError(name: string, existing: string[], reserved: string[]): string | null {
  if (!name) return 'flab.param.errEmpty';
  if (!PARAM_NAME.test(name)) return 'flab.param.errPattern';
  if (reserved.includes(name)) return 'flab.param.errReserved';
  if (existing.includes(name)) return 'flab.param.errDuplicate';
  if (existing.length >= MAX_PARAMS) return 'flab.param.errLimit';
  return null;
}

// ------------------------------------------------------------------ server messages

/**
 * The formula engine reports errors in Russian. Known messages are mapped to
 * i18n keys so the English UI shows English text; unknown ones are shown as is.
 */
const MESSAGES: [RegExp, string, string[]][] = [
  [/^Формула длиннее (\d+) символов$/, 'flab.srv.tooLong', ['n']],
  [/^Слишком большое число$/, 'flab.srv.bigNumber', []],
  [/^Недопустимый символ «(.+)»$/, 'flab.srv.badChar', ['a']],
  [/^Формула содержит слишком много элементов$/, 'flab.srv.tooManyTokens', []],
  [/^Ожидается «(.+)», найдено «(.*)»$/, 'flab.srv.expected', ['a', 'b']],
  [/^Формула слишком сложная/, 'flab.srv.tooComplex', []],
  [/^Слишком глубокая вложенность выражения$/, 'flab.srv.tooDeep', []],
  [/^Неизвестная функция «(.+)»$/, 'flab.srv.unknownFn', ['a']],
  [/^Функция «(.+)» принимает аргументов: (\d+)$/, 'flab.srv.arity', ['a', 'n']],
  [/^После «(.+)» ожидается «\(»$/, 'flab.srv.needParen', ['a']],
  [/^Неизвестная переменная «(.+)»$/, 'flab.srv.unknownVar', ['a']],
  [/^Неожиданный конец формулы$/, 'flab.srv.unexpectedEnd', []],
  [/^Неожиданный символ «(.+)»$/, 'flab.srv.unexpected', ['a']],
  [/^Недопустимое имя параметра «(.+)»$/, 'flab.srv.badParam', ['a']],
  [/^Пустая формула$/, 'flab.srv.empty', []],
  [/^Лишний фрагмент «(.+)» после конца выражения$/, 'flab.srv.tail', ['a']],
  [/^Формула не зависит от z/, 'flab.srv.noZ', []],
  [/^Формула линейна по z/, 'flab.srv.linear', []]
];

export function serverMessage(msg: string, t: (key: string, vars?: Record<string, string | number>) => string): string {
  for (const [re, key, names] of MESSAGES) {
    const m = re.exec(msg);
    if (m) {
      const vars: Record<string, string> = {};
      names.forEach((n, i) => {
        const v = m[i + 1] ?? '';
        vars[n] = v === 'конец формулы' ? t('flab.srv.endWord') : v;
      });
      return t(key, vars);
    }
  }
  return msg;
}

/** Name of the unknown variable in a server error, if that is the error. */
export function unknownVariable(msg: string | undefined | null): string | null {
  const m = msg ? /^Неизвестная переменная «(.+)»$/.exec(msg) : null;
  return m ? m[1] : null;
}

// ------------------------------------------------------------------ views

/** Hand-picked views for the built-in examples; generic defaults otherwise. */
const EXAMPLE_VIEWS: Record<string, ViewLike> = {
  quadratic: { center_x: -0.6, center_y: 0, span: 3.4 },
  cubic: { center_x: 0, center_y: 0, span: 3.0 },
  quartic: { center_x: -0.1, center_y: 0, span: 3.0 },
  julia: { center_x: 0, center_y: 0, span: 3.4 },
  sine: { center_x: 0, center_y: 0, span: 6.4 },
  exp: { center_x: 0, center_y: 0, span: 4 },
  lambda: { center_x: 0.5, center_y: 0, span: 1.5 },
  param: { center_x: -0.5, center_y: 0, span: 3.6 },
  magnet: { center_x: 1.3, center_y: 0, span: 6 },
  cosh: { center_x: 0, center_y: 0, span: 7 }
};

export function suggestView(mode: 'mandelbrot' | 'julia', exampleId?: string): ViewLike {
  if (exampleId && EXAMPLE_VIEWS[exampleId]) return { ...EXAMPLE_VIEWS[exampleId], rotation: 0 };
  return mode === 'julia' ? { center_x: 0, center_y: 0, span: 3.6, rotation: 0 } : { center_x: -0.5, center_y: 0, span: 4, rotation: 0 };
}
