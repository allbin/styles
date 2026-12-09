import React from 'react';
import SearchInput from '@/components/core/SearchInput';

const stops = [
  'Central station',
  'Hospital',
  'Harbour',
  'University',
  'Airport',
  'Main Square',
];

const GallerySearchInput: React.FC = () => {
  const [query, setQuery] = React.useState('');
  const [prefilled, setPrefilled] = React.useState('Prefilled');
  const matches = stops.filter((stop) =>
    stop.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div>
      <h2 className="mb-4">SearchInput</h2>
      <h3>Filtering a list</h3>
      <div className="mb-8 flex max-w-sm flex-col gap-2 rounded-md border border-primary-200 p-4">
        <SearchInput
          value={query}
          onValueChange={setQuery}
          aria-label="Search stops"
          placeholder="Search stops..."
        />
        <ul className="list-inside list-disc">
          {matches.map((stop) => (
            <li key={stop}>{stop}</li>
          ))}
        </ul>
      </div>
      <h3>Default placeholder, helper text and disabled</h3>
      <div className="mb-8 flex max-w-sm flex-col gap-8 rounded-md border border-primary-200 p-4 pb-10">
        <SearchInput
          id="search-helper"
          value={prefilled}
          onValueChange={setPrefilled}
          helperText="Escape or the cross clears it"
        />
        <SearchInput value="Disabled" onValueChange={() => {}} disabled />
      </div>
    </div>
  );
};

export default GallerySearchInput;
