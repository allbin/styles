import { describe, expect, it } from 'vitest';
import { createSearch } from './search';

const person = (firstname: string, lastname: string, email: string) => ({
  firstname,
  lastname,
  email,
});

const people = [
  person('Samuel', 'Olsson', 'samuel.olsson@allbin.se'),
  person('Samuel', 'Andersson', 'samuel.andersson@foo.se'),
  person('Åsa', 'Söderström', 'asa@foo.se'),
  person('Bjørn', 'Karlsson', 'bjorn@karlsson.no'),
  person('Anna', 'Carlsson', 'anna@carlsson.se'),
  person('Maria', 'Nilsson', 'maria@foo.se'),
  person('Marie', 'Berg', 'marie@foo.se'),
];

const searchPeople = createSearch(people, (p) => [
  p.firstname,
  p.lastname,
  p.email,
]);

const names = (query: string) =>
  searchPeople(query).map((p) => `${p.firstname} ${p.lastname}`);

describe('createSearch', () => {
  it('matches every term against any field, in any order', () => {
    expect(names('sam o')).toEqual(['Samuel Olsson']);
    expect(names('olsson samuel')).toEqual(['Samuel Olsson']);
  });

  it('matches one or two character terms only at the start of a word', () => {
    expect(names('ss')).toEqual([]);
  });

  it('matches longer terms anywhere in a word', () => {
    expect(names('derstr')).toEqual(['Åsa Söderström']);
  });

  it('ignores case and diacritics on both sides', () => {
    expect(names('soderstrom')).toEqual(['Åsa Söderström']);
    expect(names('SÖDER')).toEqual(['Åsa Söderström']);
    expect(names('bjorn')).toEqual(['Bjørn Karlsson']);
  });

  it('matches parts of an email address, or its words run together', () => {
    expect(names('olsson@allbin')).toEqual(['Samuel Olsson']);
    expect(names('karlsson.no')).toEqual(['Bjørn Karlsson']);
    expect(names('samuelolsson')).toEqual(['Samuel Olsson']);
  });

  it('allows one typo when nothing matches exactly', () => {
    const samuels = ['Samuel Olsson', 'Samuel Andersson'];
    expect(names('samual')).toEqual(samuels);
    expect(names('samuuel')).toEqual(samuels);
    expect(names('samul olsson')).toEqual(['Samuel Olsson']);
    expect(names('karlson')).toEqual(['Bjørn Karlsson']);
    expect(names('nislson')).toEqual(['Maria Nilsson']);
  });

  it('allows no more than one typo per term, and every term must match', () => {
    expect(names('smaul')).toEqual([]);
    expect(names('samul xyzzy')).toEqual([]);
  });

  it('lists no near misses when the query matches exactly', () => {
    expect(names('karlsson')).toEqual(['Bjørn Karlsson']);
    expect(names('maria')).toEqual(['Maria Nilsson']);
  });

  it('allows no typo in terms shorter than five characters', () => {
    expect(names('mrie')).toEqual([]);
  });

  it('finds an id by any of its parts', () => {
    const tenants = [
      { id: '3f2a9c1e-4b7d-4e2a-9a0f-1c2d3e4f5a6b' },
      { id: '8d7c6b5a-1234-4e2a-8b9c-0d1e2f3a4b5c' },
    ];
    const searchTenants = createSearch(tenants, (tenant) => [tenant.id]);
    expect(searchTenants('3f2a9c1e-4b7d-4e2a-9a0f-1c2d3e4f5a6b')).toEqual([
      tenants[0],
    ]);
    expect(searchTenants('9a0f')).toEqual([tenants[0]]);
    expect(searchTenants('8d7c6b5a1234')).toEqual([tenants[1]]);
  });

  it('keeps input order', () => {
    expect(names('samuel')).toEqual(['Samuel Olsson', 'Samuel Andersson']);
  });

  it('returns every item for a query without terms', () => {
    expect(searchPeople('')).toBe(people);
    expect(searchPeople('  @. ')).toBe(people);
  });

  it('skips missing text', () => {
    const items = [{ name: 'Portal', description: null }];
    const search = createSearch(items, (item) => [item.name, item.description]);
    expect(search('portal')).toEqual(items);
  });
});
