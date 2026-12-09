import React from 'react';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/core/Table';

const departures = [
  { line: '1', destination: 'Central station', time: '12:02', late: 0 },
  { line: '4', destination: 'Hospital', time: '12:05', late: 2 },
  { line: '7', destination: 'Harbour', time: '12:10', late: 0 },
  { line: '12', destination: 'University', time: '12:14', late: 6 },
  { line: '21', destination: 'Airport', time: '12:20', late: 0 },
];

const GalleryTable: React.FC = () => {
  return (
    <div>
      <h2 className="mb-4">Table</h2>
      <h3>Caption, header, striped body and footer</h3>
      <div className="mb-8 overflow-x-auto rounded-md border border-primary-200 p-4">
        <Table>
          <TableCaption>Departures from Main Square</TableCaption>
          <TableHead>
            <TableRow>
              <TableHeaderCell scope="col">Line</TableHeaderCell>
              <TableHeaderCell scope="col">Destination</TableHeaderCell>
              <TableHeaderCell scope="col" className="text-right">
                Time
              </TableHeaderCell>
              <TableHeaderCell scope="col" className="text-right">
                Delay
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {departures.map((d) => (
              <TableRow key={d.line}>
                <TableCell className="font-semibold">{d.line}</TableCell>
                <TableCell>{d.destination}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {d.time}
                </TableCell>
                <TableCell
                  className={
                    d.late > 5
                      ? 'text-right text-red-700 tabular-nums'
                      : 'text-right tabular-nums'
                  }
                >
                  {d.late ? `${d.late} min` : '-'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={3}>Departures</TableCell>
              <TableCell className="text-right">{departures.length}</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );
};

export default GalleryTable;
