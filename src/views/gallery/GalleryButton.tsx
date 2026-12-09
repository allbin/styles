import React, { useEffect, useState } from 'react';
import Button from '@/components/core/Button';
import IconButton from '@/components/core/IconButton';
import { buttonVariants } from '@/components/core/ButtonVariants';
import { cn } from '@/helpers/classnames';
import { IconHalfCookie, IconTrash } from '@allbin/icons';

const Btn: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isLoading) {
      setTimeout(() => {
        setIsLoading(false);
      }, 3000);
    }
  }, [isLoading]);

  return (
    <div>
      <h2 className="mb-4">Buttons</h2>
      <h3>Variants</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Button onClick={() => console.log('click')}>Standard button</Button>
        <Button variant="filled">Filled button</Button>
        <Button variant="ghost">Ghost button</Button>
        <Button disabled>Standard disabled button</Button>
        <Button variant="filled" disabled>
          Filled disabled button
        </Button>
      </div>
      <h3>Rounded</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Button round>Standard round button</Button>
        <Button round variant="filled">
          Filled round button
        </Button>
        <Button round variant="filled" size="lg">
          Filled large round button
        </Button>
      </div>
      <h3>Sizes</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Button size="sm">Small button</Button>
        <Button size="md">Default medium button</Button>
        <Button size="lg">Large button</Button>
        <Button size="xl">Extra large button</Button>
      </div>
      <h3>Text with icons </h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Button startIcon={<IconHalfCookie />}>Start icon button</Button>
        <Button endIcon={<IconHalfCookie />}>End icon button</Button>
        <Button size="lg" endIcon={<IconHalfCookie />}>
          Large end icon button
        </Button>
        <Button startIcon={<IconHalfCookie />} endIcon={<IconTrash />}>
          Start and End icon button
        </Button>
        <Button
          size="xl"
          startIcon={<IconHalfCookie />}
          endIcon={<IconTrash />}
        >
          Extra large start icon button
        </Button>
      </div>
      <h3>Loading</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Button loading={true} endIcon={<IconHalfCookie />}>
          Loading button
        </Button>
        <Button
          loading={isLoading}
          startIcon={<IconHalfCookie />}
          onClick={() => setIsLoading(true)}
        >
          Click for loading state
        </Button>
      </div>
      <h3>Tooltip</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Button
          id="button-1"
          toolTip="This is a tooltip"
          onClick={() => setIsLoading(true)}
        >
          Hover for tool tip
        </Button>
      </div>
      <h3>Full width buttons</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <Button className="w-full">Standard button</Button>
        <Button className="w-full" variant="filled">
          Filled button
        </Button>
        <Button className="w-full" variant="ghost">
          Ghost button
        </Button>
        <Button className="w-full" variant="outline" disabled>
          Disabled button
        </Button>
      </div>
      <h3>Colors</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <div className="flex flex-wrap gap-2">
          <Button color="red">Red standard button</Button>
          <Button color="red" variant="filled">
            Red filled button
          </Button>
          <Button color="red" variant="outline" disabled>
            Red disabled button
          </Button>
          <Button color="red" variant="filled" disabled>
            Red filled disabled button
          </Button>
          <Button round color="red" variant="filled">
            Red round filled button
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button color="green">Green standard button</Button>
          <Button color="green" variant="filled">
            Green filled button
          </Button>
          <Button color="green" variant="outline" disabled>
            Green disabled button
          </Button>
          <Button color="green" variant="filled" disabled>
            Green filled disabled button
          </Button>
          <Button round color="green" variant="filled">
            Green round filled button
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button color="blue">Blue standard button</Button>
          <Button color="blue" variant="filled">
            Blue filled button
          </Button>
          <Button color="blue" variant="outline" disabled>
            Blue disabled button
          </Button>
          <Button color="blue" variant="filled" disabled>
            Blue filled disabled button
          </Button>
          <Button round color="blue" variant="filled">
            Blue round filled button
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button color="yellow">Yellow standard button</Button>
          <Button color="yellow" variant="filled">
            Yellow filled button
          </Button>
          <Button color="yellow" variant="outline" disabled>
            Yellow disabled button
          </Button>
          <Button color="yellow" variant="filled" disabled>
            Yellow filled disabled button
          </Button>
          <Button round color="yellow" variant="filled">
            Yellow round filled button
          </Button>
        </div>
      </div>
      <h3>Button look on other elements (buttonVariants)</h3>
      <div className="mb-8 flex flex-wrap items-center gap-2 rounded-md border border-primary-200 p-4">
        {/* The label opens the file picker. The input stays focusable, so the
            label shows the focus ring while the input has focus. */}
        <input id="gallery-button-file" type="file" className="peer sr-only" />
        <label
          htmlFor="gallery-button-file"
          className={cn(
            buttonVariants({ variant: 'filled' }),
            'cursor-pointer peer-focus-visible:shadow-[0_0_0_3px_inset_white] peer-focus-visible:ring-2 peer-focus-visible:ring-primary-600 peer-focus-visible:ring-inset',
          )}
        >
          Choose a file (a label styled with buttonVariants)
        </label>
      </div>
      <h3>Standard icon buttons</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <IconButton icon={<IconHalfCookie />} aria-label="Cookie" />
        <IconButton
          variant="filled"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          variant="ghost"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          variant="outline"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          loading={true}
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton disabled icon={<IconHalfCookie />} aria-label="Cookie" />
        <IconButton
          id="icon-button-delete"
          toolTip="Delete"
          icon={<IconTrash />}
          aria-label="Delete"
          onClick={() => console.log('Delete')}
        />
        <IconButton
          variant="ghost"
          className="opacity-50 hover:text-red-400 hover:opacity-100"
          icon={<IconTrash />}
          aria-label="Delete"
        />
      </div>
      <h3>Round icon buttons</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <IconButton round icon={<IconHalfCookie />} aria-label="Cookie" />
        <IconButton
          round
          variant="filled"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          round
          variant="ghost"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          round
          variant="outline"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          round
          loading={true}
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          round
          disabled
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          round
          icon={<IconTrash />}
          aria-label="Delete"
          onClick={() => console.log('Delete')}
        />
        <IconButton
          variant="ghost"
          className="opacity-50 hover:text-red-400 hover:opacity-100"
          icon={<IconTrash />}
          aria-label="Delete"
        />
      </div>
      <h3>Icon button sizes</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <IconButton size="sm" icon={<IconHalfCookie />} aria-label="Cookie" />
        <IconButton size="md" icon={<IconHalfCookie />} aria-label="Cookie" />
        <IconButton size="lg" icon={<IconHalfCookie />} aria-label="Cookie" />
        <IconButton size="xl" icon={<IconHalfCookie />} aria-label="Cookie" />
      </div>
      <h3>Icon button colors</h3>
      <div className="mb-8 flex flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <IconButton
          color="red"
          variant="filled"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton color="red" icon={<IconHalfCookie />} aria-label="Cookie" />
        <IconButton
          color="green"
          variant="filled"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          color="green"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          color="blue"
          variant="filled"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          color="blue"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          color="yellow"
          variant="filled"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
        <IconButton
          color="yellow"
          icon={<IconHalfCookie />}
          aria-label="Cookie"
        />
      </div>
    </div>
  );
};

export default Btn;
