/**
 * @typeParam T: element of the arr
 * @typeParam N: number of T type elements
 */
export type Tuple<T, N extends number, R extends T[] = []> =
  R["length"] extends N ? R : Tuple<T, N, [...R, T]>;

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

type Builtin = Date | Uint8Array | RegExp;

export type ExpandRecursively<T> =
  T extends Builtin ? T
  : T extends Array<infer U> ? ExpandRecursively<U>[]
  : T extends object ? { [K in keyof T]: ExpandRecursively<T[K]> }
  : T;

export type UnwrapTuple<T extends unknown[]> =
  T extends [infer U] ? U : T[number];
