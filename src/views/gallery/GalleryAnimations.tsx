import React, { useState } from 'react';
import Button from '@/components/core/Button';
import IconButton from '@/components/core/IconButton';
import { IconPlus, IconTrash } from '@/icons';
import { useAnimations } from '@/stores/animations';
import { useAutoAnimateConditional } from '@/hooks/useAutoAnimateConditional';

const stops = [
  'Central station',
  'Hospital',
  'Harbour',
  'University',
  'Airport',
  'Main square',
  'Library',
  'Stadium',
];

const GalleryAnimations: React.FC = () => {
  const { mode, enabled } = useAnimations();
  const [items, setItems] = useState(stops.slice(0, 3));
  const [listRef] = useAutoAnimateConditional<HTMLUListElement>();

  const addStop = () => {
    const next = stops.find((stop) => !items.includes(stop));
    if (!next) return;
    // Inserted at a random place, so the moving items show the animation.
    const at = Math.floor(Math.random() * (items.length + 1));
    setItems([...items.slice(0, at), next, ...items.slice(at)]);
  };

  return (
    <div>
      <h2 className="mb-4">Animations</h2>
      <p className="mb-6 max-w-prose">
        The animation setting in the top bar is stored in{' '}
        <code>@/stores/animations</code>. On &quot;system&quot; it follows the
        operating system&apos;s reduce-motion setting. When animations are off,
        the store puts <code>no-animations</code> on <code>&lt;html&gt;</code>,
        which stops CSS transitions and Radix animations; Toast and{' '}
        <code>useAutoAnimateConditional</code> read the store directly.
      </p>
      <p className="mb-6">
        Setting: <strong>{mode}</strong>. Animations are{' '}
        <strong>{enabled ? 'on' : 'off'}</strong>.
      </p>

      <h3>useAutoAnimateConditional</h3>
      <div className="mb-8 rounded-md border border-primary-200 p-4">
        <Button
          startIcon={<IconPlus />}
          onClick={addStop}
          disabled={items.length === stops.length}
        >
          Add stop
        </Button>
        <ul ref={listRef} className="mt-4 flex max-w-sm flex-col gap-2">
          {items.map((item) => (
            <li
              key={item}
              className="flex items-center justify-between rounded-md bg-background-200 py-1 pr-1 pl-3"
            >
              {item}
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={`Remove ${item}`}
                icon={<IconTrash />}
                onClick={() => setItems(items.filter((i) => i !== item))}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default GalleryAnimations;
