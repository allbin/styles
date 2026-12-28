import React from 'react';
import NavElement from './NavElement';
import { HomeIcon } from '@heroicons/react/24/outline';

const LeftPanel: React.FC = () => {
  return (
    <div className="size-full bg-background-200">
      <div className="flex flex-col gap-1 p-4">
        <span className="mb-3 text-sm font-bold">Level - 200</span>
        <NavElement to="/">
          <HomeIcon className="size-5" />
          Start
        </NavElement>
        <NavElement to="/colors">Colors</NavElement>
        <NavElement to="/fonts">Text and fonts</NavElement>
        <NavElement to="/icons">Icons</NavElement>
        <NavElement to="/animations">Animations</NavElement>
        <span className="mt-3 text-sm font-bold">Components</span>
        <NavElement to="/alert">Alert</NavElement>
        <NavElement to="/applauncher">AppLauncher</NavElement>
        <NavElement to="/autocomplete">Autocomplete</NavElement>
        <NavElement to="/badge">Badge and Chip</NavElement>
        <NavElement to="/button">Button</NavElement>
        <NavElement to="/carousel">Carousel</NavElement>
        <NavElement to="/checkbox">Checkbox</NavElement>
        <NavElement to="/dropdown">Dropdown</NavElement>
        <NavElement to="/image">Image</NavElement>
        <NavElement to="/infotooltip">InfoTooltip</NavElement>
        <NavElement to="/input">Input</NavElement>
        <NavElement to="/popover">Popover and Menu</NavElement>
        <NavElement to="/positionpad">PositionPad</NavElement>
        <NavElement to="/progress">Progress and Skeleton</NavElement>
        <NavElement to="/searchinput">SearchInput</NavElement>
        <NavElement to="/slider">Slider</NavElement>
        <NavElement to="/table">Table</NavElement>
        <NavElement to="/toast">Toast</NavElement>
        <NavElement to="/togglebutton">ToggleButton</NavElement>
        <NavElement to="/togglebuttongroup">ToggleButtonGroup</NavElement>
      </div>
    </div>
  );
};

export default LeftPanel;
