import React from 'react';
import Badge from '@/components/core/Badge';
import Chip from '@/components/core/Chip';
import IconButton from '@/components/core/IconButton';
import { IconCheck, IconList } from '@/icons';

const GalleryBadgeChip: React.FC = () => {
  const [count, setCount] = React.useState(3);
  const [active, setActive] = React.useState(false);

  return (
    <div>
      <h2 className="mb-4">Badge</h2>
      <h3>Counts and colours</h3>
      <div className="mb-8 flex flex-wrap items-center gap-6 rounded-md border border-primary-200 p-4">
        <Badge content={count} label={`${count} unread messages`}>
          <IconButton
            aria-label="Messages, add one"
            icon={<IconList aria-hidden="true" />}
            onClick={() => setCount((c) => c + 1)}
          />
        </Badge>
        <Badge content={0}>
          <IconButton aria-label="Zero, hidden" icon={<IconList />} />
        </Badge>
        <Badge content={0} showZero color="green">
          <IconButton aria-label="Zero, shown" icon={<IconList />} />
        </Badge>
        <Badge content={7} color="red">
          <IconButton aria-label="Red" icon={<IconList />} />
        </Badge>
        <Badge content={12} color="blue">
          <IconButton aria-label="Blue" icon={<IconList />} />
        </Badge>
        <Badge content={5} color="yellow">
          <IconButton aria-label="Yellow" icon={<IconList />} />
        </Badge>
        <Badge content={1500}>
          <IconButton aria-label="Capped at 99" icon={<IconList />} />
        </Badge>
        <Badge content={1500} max={999}>
          <IconButton aria-label="Capped at 999" icon={<IconList />} />
        </Badge>
      </div>

      <h2 className="mb-4">Chip</h2>
      <h3>Static</h3>
      <div className="mb-8 flex flex-wrap items-center gap-2 rounded-md border border-primary-200 p-4">
        <Chip name="Filled" />
        <Chip name="Outline" filled={false} />
        <Chip
          name="With description"
          description={'Hover or focus me.\nA second row.'}
        />
        <Chip
          name="End adornment"
          filled={false}
          endAdornment={<IconCheck aria-hidden="true" />}
        />
      </div>
      <h3>Clickable</h3>
      <div className="mb-8 flex flex-wrap items-center gap-2 rounded-md border border-primary-200 p-4">
        <Chip
          name={active ? 'Active filter' : 'Inactive filter'}
          filled={active}
          onClick={() => setActive((a) => !a)}
          endAdornment={active ? <IconCheck aria-hidden="true" /> : undefined}
        />
        <Chip
          name="Clickable with description"
          filled={false}
          description="Opens the details"
          onClick={() => console.log('chip click')}
        />
        <Chip name="Disabled" disabled onClick={() => {}} />
      </div>
    </div>
  );
};

export default GalleryBadgeChip;
