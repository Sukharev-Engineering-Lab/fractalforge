import { describe, expect, it } from 'vitest';
import {
  FALLBACK_RESERVED, normalizeWithMap, paramNameError, serverMessage, sourceIndex, suggestView, tokenize, unknownVariable
} from './formulaText';

describe('normalizeWithMap', () => {
  it('mirrors the server normalisation', () => {
    expect(normalizeWithMap('  z² + c ').text).toBe('z^2 + c');
    expect(normalizeWithMap('z**3 − c').text).toBe('z^3 - c');
    expect(normalizeWithMap('f(z) = z^2 + c').text).toBe('z^2 + c');
  });
  it('maps normalised positions back to the source', () => {
    const src = 'f(z) = z² + q';
    const { text, map } = normalizeWithMap(src);
    const pos = text.indexOf('q');
    expect(src[map[pos]]).toBe('q');
  });
});

describe('sourceIndex', () => {
  it('locates the offending character in the original text', () => {
    // server: "z^2 + $c" -> position 6 in normalised text
    expect(sourceIndex('  z^2 + $c', 6)).toBe(8);
    expect(sourceIndex('z² + $', 6)).toBe(5);
  });
  it('matches positions reported by the real server', () => {
    // captured from POST /api/formula/validate
    const a = 'f(z) = z² + $';
    expect(a[sourceIndex(a, 6)!]).toBe('$');
    const b = 'z·z − c ÷ 2 + #';
    expect(b[sourceIndex(b, 14)!]).toBe('#');
    const c = 'z^2 + c) ';
    expect(c[sourceIndex(c, 7)!]).toBe(')');
  });
  it('clamps end-of-input positions', () => {
    const src = 'z^2 +   ';
    expect(sourceIndex(src, 5)).toBe(5);
    expect(sourceIndex(src, 999)).toBe(5);
    expect(sourceIndex(src, null)).toBeNull();
  });
});

describe('tokenize', () => {
  it('classifies tokens for display only', () => {
    const toks = tokenize('z^2 + a*sin(z) + 2.5i + pi', ['sin'], ['pi', 'i'], ['z', 'c'], ['a']).filter((x) => x.kind !== 'space');
    expect(toks.map((x) => x.kind)).toEqual(['var', 'op', 'num', 'op', 'param', 'op', 'fn', 'paren', 'var', 'paren', 'op', 'num', 'op', 'const']);
    expect(toks.map((x) => x.text).join('')).toBe('z^2+a*sin(z)+2.5i+pi');
  });
});

describe('paramNameError', () => {
  it('enforces the server naming rules', () => {
    expect(paramNameError('a', [], FALLBACK_RESERVED)).toBeNull();
    expect(paramNameError('k_1', ['a'], FALLBACK_RESERVED)).toBeNull();
    expect(paramNameError('', [], FALLBACK_RESERVED)).toBe('flab.param.errEmpty');
    expect(paramNameError('1a', [], FALLBACK_RESERVED)).toBe('flab.param.errPattern');
    expect(paramNameError('Alpha', [], FALLBACK_RESERVED)).toBe('flab.param.errPattern');
    expect(paramNameError('a'.repeat(17), [], FALLBACK_RESERVED)).toBe('flab.param.errPattern');
    expect(paramNameError('sin', [], FALLBACK_RESERVED)).toBe('flab.param.errReserved');
    expect(paramNameError('z', [], FALLBACK_RESERVED)).toBe('flab.param.errReserved');
    expect(paramNameError('a', ['a'], FALLBACK_RESERVED)).toBe('flab.param.errDuplicate');
    expect(paramNameError('q', ['a', 'b', 'd', 'f', 'g', 'h', 'j', 'k'], FALLBACK_RESERVED)).toBe('flab.param.errLimit');
  });
});

describe('server messages', () => {
  const t = (key: string, vars?: Record<string, string | number>) => `${key}:${JSON.stringify(vars || {})}`;
  it('maps known Russian messages to i18n keys', () => {
    expect(serverMessage('Неизвестная функция «foo»', t)).toBe('flab.srv.unknownFn:{"a":"foo"}');
    expect(serverMessage('Функция «pow» принимает аргументов: 2', t)).toBe('flab.srv.arity:{"a":"pow","n":"2"}');
    expect(serverMessage('Ожидается «)», найдено «конец»', t)).toBe('flab.srv.expected:{"a":")","b":"конец"}');
    expect(serverMessage('something else', t)).toBe('something else');
  });
  it('extracts unknown variable names', () => {
    expect(unknownVariable('Неизвестная переменная «a»')).toBe('a');
    expect(unknownVariable('Пустая формула')).toBeNull();
  });
});

describe('suggestView', () => {
  it('uses example views and mode defaults', () => {
    expect(suggestView('mandelbrot', 'quadratic').center_x).toBe(-0.6);
    expect(suggestView('julia').center_x).toBe(0);
    expect(suggestView('mandelbrot', 'unknown').span).toBe(4);
  });
});
