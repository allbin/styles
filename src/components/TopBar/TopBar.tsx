import React, { useContext } from 'react';
import Profile from './Profile';
import { ThemeCtx } from '../../contexts/ThemeContext';
import Select from '../Select';
import Input from '../core/Input';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useAnimations, type AnimationMode } from '@/stores/animations';
import AppLauncherView from '@/components/AppLauncher/AppLauncherView';
import { galleryLauncherItems } from '@/views/gallery/appLauncherFixtures';

const themes = [
  {
    id: 'default',
    label: 'Transport theme',
    description: 'Overrides for Transport',
  },
  {
    id: 'default dark',
    label: 'Transport dark theme',
    description: 'Dark overrides for Transport',
  },
];

const animationModes: {
  id: AnimationMode;
  label: string;
  description: string;
}[] = [
  {
    id: 'system',
    label: 'Animations: system',
    description: 'Follow the operating system setting',
  },
  { id: 'enabled', label: 'Animations: on', description: 'Always animate' },
  { id: 'disabled', label: 'Animations: off', description: 'Never animate' },
];

const TopBar: React.FC = () => {
  const [theme, setTheme] = useContext(ThemeCtx);
  const animationMode = useAnimations((state) => state.mode);
  const setAnimationMode = useAnimations((state) => state.setMode);
  return (
    <div className="flex h-full items-center gap-2 border-b border-b-background-200">
      <div className="mr-auto pl-4">LOGO</div>
      <div className="flex w-80">
        <Input
          id="search"
          placeholder="Search"
          startAdornment={<MagnifyingGlassIcon className="size-5" />}
        />
      </div>
      <div className="ml-auto flex w-fit gap-1 px-1">
        <Select
          options={animationModes}
          onSelect={(v) => setAnimationMode(v as AnimationMode)}
          value={animationMode}
        />
        <Select options={themes} onSelect={(v) => setTheme(v)} value={theme} />
        <AppLauncherView
          status="ready"
          items={galleryLauncherItems}
          variant="filled"
        />
        <Profile />
      </div>
    </div>
  );
};

export default TopBar;
