import React from 'react';
import { IconAlignLeft, IconAlignCenter, IconAlignRight } from '@allbin/icons';
import ToggleButtonGroup from '@/components/core/ToggleButtonGroup';

const GalleryToggleButtonGroup: React.FC = () => {
  const options = [
    {
      label: 'Left',
      icon: <IconAlignLeft className="size-6" />,
      value: 'left',
      tooltip: 'Align left',
    },
    {
      label: 'Center',
      icon: <IconAlignCenter className="size-6" />,
      value: 'center',
      tooltip: 'Align center',
    },
    {
      label: 'Right',
      icon: <IconAlignRight className="size-6" />,
      value: 'right',
      tooltip: 'Align right',
    },
  ];

  const [value, setValue] = React.useState<string | undefined>('left');
  const [savedValue, setSavedValue] = React.useState<string | undefined>(
    'left',
  );
  const [pendingValue, setPendingValue] = React.useState<string>();
  const saveTimeout = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(saveTimeout.current), []);

  /** Pretends to save the choice, as a group backed by a request would. */
  const save = (next: string) => {
    setPendingValue(next);
    saveTimeout.current = setTimeout(() => {
      setSavedValue(next);
      setPendingValue(undefined);
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">Icons only</div>
        <ToggleButtonGroup
          id="group-icons"
          aria-label="Alignment, icons only"
          options={options.map(({ icon, value, tooltip }) => ({
            icon,
            value,
            tooltip,
          }))}
          value={value}
          onChange={(value) => {
            setValue(value);
          }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">Labels only</div>
        <ToggleButtonGroup
          id="group-labels"
          aria-label="Alignment, labels only"
          options={options.map(({ label, value }) => ({ label, value }))}
          value={value}
          onChange={(value) => {
            setValue(value);
          }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">
          Icons and labels w tooltip
        </div>
        <ToggleButtonGroup
          id="group-icons-and-labels"
          aria-label="Alignment"
          options={options}
          value={value}
          onChange={(value) => {
            setValue(value);
          }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">
          Loading (saves for 1.5 s after a change)
        </div>
        <ToggleButtonGroup
          id="group-loading"
          aria-label="Alignment, saved"
          options={options}
          value={savedValue}
          loadingValue={pendingValue}
          onChange={save}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">
          Label class name (labels hidden below the sm breakpoint)
        </div>
        <ToggleButtonGroup
          id="group-label-class-name"
          aria-label="Alignment, compact"
          options={options.map((option) => ({
            ...option,
            labelClassName: 'max-sm:sr-only',
          }))}
          value={value}
          onChange={(value) => {
            setValue(value);
          }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">
          Disabled w tooltip
        </div>
        <ToggleButtonGroup
          id="group-disabled"
          aria-label="Alignment, disabled"
          disabled
          options={options}
          value={value}
          onChange={(value) => {
            setValue(value);
          }}
        />
      </div>
    </div>
  );
};

export default GalleryToggleButtonGroup;
