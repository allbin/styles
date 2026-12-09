import React from 'react';
import {
  OptionsProps,
  OptionsType,
  Dropdown,
} from '@/components/core/Dropdown';
import Button from '@/components/core/Button';
import { IconMail, IconMessage, IconSmartphoneDevice } from '@/icons';

const GalleryDropdown: React.FC = () => {
  const dropdownCategoryData: OptionsProps[] = [
    { id: '1', label: 'Apple' },
    { id: '2', label: 'Orange', color: 'green' },
    { category: 'Drinks' },
    { id: '4', label: 'Cola' },
    { id: '5', label: 'Fanta' },
    { category: 'Admin' },
    { id: '7', label: 'Remove all items', color: 'red' },
  ];
  const dropdownData: OptionsProps[] = [
    { id: '1', label: 'Apple' },
    { id: '2', label: 'Orange', color: 'green' },
    { id: '4', label: 'Cola' },
    { id: '5', label: 'Fanta' },
    { id: '7', label: 'Remove all items', color: 'red' },
  ];

  const dropdownDescriptionData: OptionsProps[] = [
    { id: '1', label: 'Apple', description: 'Tastes like apple!' },
    {
      id: '2',
      label: 'Orange',
      description: 'Tastes like Fanta!',
      color: 'green',
    },
    { id: '4', label: 'Cola', description: 'Tastes like Coca Cola!' },
    { id: '5', label: 'Fanta', description: 'Tastes like Orange!' },
    { id: '7', label: 'Remove all items', color: 'red' },
  ];

  const dropdownIconData: OptionsProps[] = [
    { id: 'email', label: 'Email', icon: <IconMail className="size-5" /> },
    { id: 'sms', label: 'SMS', icon: <IconMessage className="size-5" /> },
    {
      id: 'push',
      label: 'Push notification',
      description: 'Sent to the app',
      icon: <IconSmartphoneDevice className="size-5" />,
    },
  ];

  const selectedValue: OptionsType = {
    id: '1',
    label: 'Apple',
  };

  const [clearableValue, setClearableValue] =
    React.useState<OptionsType | null>(selectedValue);
  const [inlineErrorValue, setInlineErrorValue] =
    React.useState<OptionsType | null>(null);

  return (
    <div>
      <h2 className="mb-4">Dropdown</h2>
      <h3>Variants</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-gray-300 p-4">
        <Dropdown
          id="dropdown-1"
          placeholder="Default dropdown with onChange"
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
          options={dropdownData}
        />
        <Dropdown
          id="dropdown-2"
          placeholder="This one is disabled"
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
          disabled
          options={dropdownData}
        />
        <Dropdown
          id="dropdown-3"
          placeholder="Selected value"
          value={selectedValue}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
          options={dropdownData}
        />
        <Dropdown
          id="dropdown-4"
          placeholder="Error"
          error
          errorMessage="This is an error"
          options={dropdownData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
        <Dropdown
          id="dropdown-5"
          placeholder="300px width"
          dropDownWidth="300px"
          options={dropdownData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
        <Dropdown
          id="dropdown-6"
          placeholder="With categories"
          options={dropdownCategoryData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
        <Dropdown
          id="dropdown-7"
          placeholder="Defined hight on option box"
          optionsContainerMaxHeight="200px"
          options={dropdownCategoryData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
      </div>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-gray-300 p-4 pt-8">
        <Dropdown
          id="dropdown-8"
          placeholder="With label"
          label="This is a label with absolute position"
          options={dropdownData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
      </div>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-gray-300 p-4 pb-8">
        <Dropdown
          id="dropdown-9"
          placeholder="With helper text"
          helperText="This is a helper text with absolute position"
          options={dropdownData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
      </div>
      <h3>Dropdown with description on options</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-gray-300 p-4">
        <Dropdown
          id="dropdown-10"
          placeholder="Default dropdown with onChange"
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
          options={dropdownDescriptionData}
        />
        <Dropdown
          id="dropdown-11"
          placeholder="This one is disabled"
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
          disabled
          options={dropdownDescriptionData}
        />
        <Dropdown
          id="dropdown-12"
          placeholder="Selected value"
          value={selectedValue}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
          options={dropdownDescriptionData}
        />
        <Dropdown
          id="dropdown-13"
          placeholder="Error"
          error
          errorMessage="This is an error"
          options={dropdownDescriptionData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
        <Dropdown
          id="dropdown-14"
          placeholder="300px width"
          dropDownWidth="300px"
          options={dropdownDescriptionData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
        <Dropdown
          id="dropdown-15"
          placeholder="With categories"
          options={dropdownCategoryData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
        <Dropdown
          id="dropdown-16"
          placeholder="Defined hight on option box"
          optionsContainerMaxHeight="200px"
          options={dropdownDescriptionData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
      </div>
      <h3>Options with icons</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-gray-300 p-4">
        <Dropdown
          id="dropdown-18"
          placeholder="Icon shown in the list and in the field"
          options={dropdownIconData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
      </div>
      <h3>Clearable</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-gray-300 p-4">
        <Dropdown
          id="dropdown-19"
          placeholder="Pick again or use the X to clear"
          clearable
          value={clearableValue}
          options={dropdownData}
          onValueChange={setClearableValue}
        />
        <span className="text-sm text-text-700">
          Value: {clearableValue ? clearableValue.label : 'null'}
        </span>
      </div>
      <h3>Inline error</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-gray-300 p-4 pb-8">
        <Dropdown
          id="dropdown-20"
          placeholder="Error shown below the field until a value is picked"
          clearable
          errorDisplay="inline"
          error={!inlineErrorValue}
          errorMessage="Pick an option"
          value={inlineErrorValue}
          options={dropdownData}
          onValueChange={setInlineErrorValue}
        />
      </div>
      <h3>Dropdown exemple</h3>
      <div className="mb-8 flex w-full flex-row gap-2 rounded-md border border-gray-300 p-4 py-10">
        <Dropdown
          id="dropdown-17"
          placeholder="Choose an option"
          label="Exemple with button"
          helperText="This is a helper text with absolute position"
          options={dropdownData}
          onValueChange={(value) => {
            console.log('Selected: ', value);
          }}
        />
        <Button className="w-[165px]" variant="filled">
          Next step
        </Button>
      </div>
    </div>
  );
};

export default GalleryDropdown;
