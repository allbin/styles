import React from 'react';
import { IconBus } from '@allbin/icons';
import ToggleButton from '@/components/core/ToggleButton';

const GalleryToggleButton: React.FC = () => {
  const [toggled, setToggled] = React.useState(false);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">Button with icon</div>
        <ToggleButton
          id="button-icon"
          aria-label="Bus"
          value={toggled}
          onToggle={() => {
            setToggled(!toggled);
          }}
        >
          <IconBus className="size-6" aria-hidden="true" />
        </ToggleButton>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">Button with label</div>
        <ToggleButton
          id="button-icon"
          value={toggled}
          onToggle={() => {
            setToggled(!toggled);
          }}
        >
          <span className="text-xl">Bus</span>
        </ToggleButton>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">
          Button with icon and label
        </div>
        <ToggleButton
          id="button-icon"
          tooltip="Bus tooltip"
          value={toggled}
          onToggle={() => {
            setToggled(!toggled);
          }}
        >
          <IconBus className="size-6" aria-hidden="true" />
          <span className="text-xl">Bus</span>
        </ToggleButton>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-sm leading-6 font-semibold">
          Disabled button with tooltip
        </div>
        <ToggleButton
          id="button-icon"
          disabled
          tooltip="Bus tooltip"
          value={toggled}
          onToggle={() => {
            setToggled(!toggled);
          }}
        >
          <IconBus className="size-6" aria-hidden="true" />
          <span className="text-xl">Bus</span>
        </ToggleButton>
      </div>
    </div>
  );
};

export default GalleryToggleButton;
