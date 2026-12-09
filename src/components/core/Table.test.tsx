import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from './Table';

describe('Table', () => {
  it('renders a semantic table', () => {
    renderWithProviders(
      <Table>
        <TableCaption>Departures</TableCaption>
        <TableHead>
          <TableRow>
            <TableHeaderCell scope="col">Line</TableHeaderCell>
            <TableHeaderCell scope="col">Time</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>4</TableCell>
            <TableCell>12:05</TableCell>
          </TableRow>
          <TableRow className="font-bold">
            <TableCell>7</TableCell>
            <TableCell>12:10</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    const table = screen.getByRole('table', { name: 'Departures' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['Line', 'Time']);

    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(rows[2]).toHaveClass('font-bold', 'border-b');
    expect(within(rows[1]).getAllByRole('cell')[1]).toHaveTextContent('12:05');
  });
});
