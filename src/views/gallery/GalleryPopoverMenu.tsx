import React from 'react';
import Button from '@/components/core/Button';
import IconButton from '@/components/core/IconButton';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/core/Popover';
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
} from '@/components/core/Menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/core/Dialog';
import {
  IconChevronDown,
  IconEdit,
  IconMoreVert,
  IconSortAsc,
  IconSortDesc,
  IconTrash,
} from '@/icons';

const sortOptions = [
  { value: 'name-asc', label: 'Name, A to Z', icon: <IconSortAsc /> },
  { value: 'name-desc', label: 'Name, Z to A', icon: <IconSortDesc /> },
  { value: 'date', label: 'Newest first', icon: <IconSortDesc /> },
];

const GalleryPopoverMenu: React.FC = () => {
  const [sort, setSort] = React.useState('name-asc');

  return (
    <div>
      <h2 className="mb-4">Popover</h2>
      <h3>Basic</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button>Open popover</Button>
          </PopoverTrigger>
          <PopoverContent className="w-72" aria-label="Popover example">
            <p className="mb-3">
              Popover content. Escape, a click outside or the button closes it.
            </p>
            <PopoverClose asChild>
              <Button size="sm">Close</Button>
            </PopoverClose>
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button>Opens above, aligned to the start</Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-64">
            Placed with side and align.
          </PopoverContent>
        </Popover>
      </div>
      <h3>Inside a dialog (disablePortal)</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Dialog with a popover</DialogTitle>
            <DialogDescription className="mb-4">
              The popover renders in place, so the dialog does not make it
              inert.
            </DialogDescription>
            <Popover>
              <PopoverTrigger asChild>
                <Button>Open popover</Button>
              </PopoverTrigger>
              <PopoverContent disablePortal className="w-64">
                Rendered inside the dialog.
              </PopoverContent>
            </Popover>
          </DialogContent>
        </Dialog>
      </div>

      <h2 className="mb-4">Menu</h2>
      <h3>Actions</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Menu>
          <MenuTrigger asChild>
            <IconButton
              aria-label="More actions"
              icon={<IconMoreVert aria-hidden="true" />}
            />
          </MenuTrigger>
          <MenuContent align="start">
            <MenuItem onSelect={() => console.log('edit')}>
              <IconEdit aria-hidden="true" />
              Edit
            </MenuItem>
            <MenuItem disabled>Duplicate (disabled)</MenuItem>
            <MenuSeparator />
            <MenuItem
              className="text-red-700"
              onSelect={() => console.log('delete')}
            >
              <IconTrash aria-hidden="true" />
              Delete
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
      <h3>Selected item</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Menu>
          <MenuTrigger asChild>
            <Button endIcon={<IconChevronDown aria-hidden="true" />}>
              Sort: {sortOptions.find((o) => o.value === sort)?.label}
            </Button>
          </MenuTrigger>
          <MenuContent align="start">
            <MenuGroup>
              <MenuLabel>Sort by</MenuLabel>
              {sortOptions.map((option) => (
                <MenuItem
                  key={option.value}
                  selected={option.value === sort}
                  onSelect={() => setSort(option.value)}
                >
                  {option.icon}
                  {option.label}
                </MenuItem>
              ))}
            </MenuGroup>
          </MenuContent>
        </Menu>
      </div>
    </div>
  );
};

export default GalleryPopoverMenu;
