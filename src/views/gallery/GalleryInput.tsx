import React from 'react';
import Input from '@/components/core/Input';
import Button from '@/components/core/Button';
import IconButton from '@/components/core/IconButton';
import { IconSearch, IconTrash, IconXmark } from '@/icons';
import { IconEmoji } from '@allbin/icons';

const GalleryInput: React.FC = () => {
  const [textValue, setTextValue] = React.useState('This contains a value');
  // A string while the field is cleared or half-typed ('', '-', '1.').
  const [numberValue, setNumberValue] = React.useState<number | string>(100);
  const [search, setSearch] = React.useState('Buses');
  const [startsAt, setStartsAt] = React.useState('2026-12-09T10:30');

  return (
    <div>
      <h2 className="mb-4">Inputs</h2>
      <h3>Input default text field</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        <Input />
        <Input disabled value={'Disabled'} />
        <Input id="error-1" error="This is an error message" />
        <Input
          id="error-2"
          placeholder="Type error to see error message"
          value={textValue}
          onChange={(e) => {
            console.log(typeof e.target.value);
            console.log(e.target.value);
            setTextValue(e.target.value);
          }}
          error={textValue === 'error' ? 'input error' : undefined}
        />
        <Input placeholder="This is a placeholder" />
        <Input startAdornment={<IconEmoji className="size-5" />} />
        <Input endAdornment={<IconEmoji className="size-5" />} />
        <Input
          startAdornment={<IconEmoji className="size-5" />}
          endAdornment={<IconTrash className="size-5" />}
        />
        <Input
          type="number"
          placeholder="Number (can be cleared)"
          value={numberValue}
          onChange={(e) => {
            setNumberValue(e.target.value);
          }}
        />
        <Input
          id="tooltip-1"
          toolTip="This is a tool tip"
          placeholder="Hover to see tooltip"
        />
      </div>
      <h3>Clickable adornments</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        {/* Icons let clicks through to the field; buttons and links in an
            adornment stay clickable. */}
        <Input
          aria-label="Search"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          startAdornment={<IconSearch className="size-5" />}
          endAdornment={
            search ? (
              <IconButton
                variant="ghost"
                size="sm"
                icon={<IconXmark />}
                aria-label="Clear search"
                onClick={() => setSearch('')}
              />
            ) : undefined
          }
        />
      </div>
      <h3>Date and time</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4 pt-10">
        <div className="flex flex-row gap-2">
          <Input id="date-1" label="Date" type="date" />
          <Input
            id="datetime-1"
            label="Starts at (datetime-local)"
            type="datetime-local"
            min="2026-01-01T00:00"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
          <Input id="text-beside-dates" label="Text (same height)" />
        </div>
      </div>
      <h3>Labels</h3>
      <div className="mb-8 flex flex-col gap-10 rounded-md border border-primary-200 p-4 pt-10">
        <Input id="id-1" label="This is a label with absolute position" />
        <Input
          id="id-node-label"
          label={
            <>
              Phone{' '}
              <span className="font-normal text-text-700">(optional)</span>
            </>
          }
          type="tel"
        />
      </div>
      <h3>Helper Text</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4 pb-10">
        <Input helperText="This is a helper text with absolute position" />
      </div>
      <h3>Input with button example</h3>
      <div className="mb-8 flex flex-row gap-2 rounded-md border border-primary-200 p-4 py-10">
        <Input
          id="id-2"
          placeholder="ex John Doe"
          label="Name"
          helperText="Enter your first and last name"
        />
        <Button variant="filled">Add</Button>
      </div>
      <h3>Input multiline text field</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        <Input type="multiline" />
        <Input type="multiline" placeholder="This is a placeholder" />
        <Input
          type="multiline"
          value={textValue}
          onChange={(e) => setTextValue(e.target.value)}
        />
        <Input type="multiline" placeholder="This is a placeholder" disabled />
        <Input
          id="error-3"
          type="multiline"
          placeholder="Error"
          error="This is an error message"
        />
        <Input type="multiline" placeholder="Resizeable textarea" resize />
        <Input type="multiline" rows={4} placeholder="4 rows textarea" />
        <Input
          id="tooltip-2"
          type="multiline"
          toolTip="This is a tooltip"
          placeholder="Tooltip"
        />
      </div>
      <h3>Min and Max multiline rows</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        <Input type="multiline" maxRows={4} placeholder="max 4 rows" />
        <Input type="multiline" minRows={2} placeholder="min 2 rows" />
        <Input
          type="multiline"
          maxRows={4}
          minRows={2}
          placeholder="min 2 and max 4 rows"
        />
      </div>
    </div>
  );
};

export default GalleryInput;
