import React, { useCallback } from 'react';
import CheckBox from '@/components/core/Checkbox';

const GalleryCheckbox: React.FC = () => {
  const [checkValue, setCheckValue] = React.useState<boolean>(false);
  const [children, setChildren] = React.useState([true, false]);
  const allChildren = children.every(Boolean)
    ? true
    : children.some(Boolean)
      ? 'indeterminate'
      : false;

  const handleChange = useCallback((checked: boolean) => {
    console.log('Checkbox checked:', checked);
    setCheckValue(checked);
  }, []);

  return (
    <div>
      <h2 className="mb-4">Checkbox</h2>
      <h3>Variants</h3>
      <div className="mb-8 flex flex-col flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <CheckBox id="checkbox-1" />
        <CheckBox id="checkbox-2" label="Checkbox Label" />
        <CheckBox
          id="Checkbox-3"
          label="With description"
          description="This is a description for the checkbox"
        />
        <CheckBox
          id="Checkbox-4"
          label="OnClick event"
          onClick={() => handleChange(!checkValue)}
          checked={checkValue}
        />
        <CheckBox
          id="Checkbox-5"
          label="Hover for tool tip"
          toolTip="This is a tooltip"
        />
        <CheckBox
          id="checkbox-error"
          label="Accept the terms"
          error="You must accept the terms"
        />
      </div>
      <h3>Indeterminate</h3>
      <div className="mb-8 flex flex-col flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <CheckBox
          id="checkbox-parent"
          label="All options"
          checked={allChildren}
          onCheckedChange={(checked) =>
            setChildren(children.map(() => checked === true))
          }
        />
        {children.map((child, i) => (
          <div key={i} className="ml-7">
            <CheckBox
              id={`checkbox-child-${i}`}
              label={`Option ${i + 1}`}
              checked={child}
              onCheckedChange={(checked) =>
                setChildren(
                  children.map((value, j) =>
                    j === i ? checked === true : value,
                  ),
                )
              }
            />
          </div>
        ))}
        <CheckBox
          id="checkbox-indeterminate-disabled"
          label="Disabled and indeterminate"
          checked="indeterminate"
          disabled
        />
      </div>
      <h3>Disabled</h3>
      <div className="mb-8 flex flex-col flex-wrap gap-2 rounded-md border border-primary-200 p-4">
        <CheckBox id="checkbox-7" label="Disabled" disabled />
        <CheckBox
          id="checkbox-6"
          label="Disabled and checked"
          checked
          disabled
        />
      </div>
    </div>
  );
};

export default GalleryCheckbox;
