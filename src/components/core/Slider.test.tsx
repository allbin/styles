import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import Slider from './Slider';

describe('Slider', () => {
  it('keeps a max of 0 instead of falling back to the default', () => {
    renderWithProviders(
      <Slider
        id="offset"
        label="Offset"
        value={[-5]}
        min={-10}
        max={0}
        onChange={vi.fn()}
      />,
    );

    const thumb = screen.getByRole('slider', { name: 'Offset' });
    expect(thumb).toHaveAttribute('aria-valuemin', '-10');
    expect(thumb).toHaveAttribute('aria-valuemax', '0');
  });

  it('defaults to the range 0 to 1', () => {
    renderWithProviders(
      <Slider id="opacity" label="Opacity" value={[0.5]} onChange={vi.fn()} />,
    );

    const thumb = screen.getByRole('slider', { name: 'Opacity' });
    expect(thumb).toHaveAttribute('aria-valuemin', '0');
    expect(thumb).toHaveAttribute('aria-valuemax', '1');
  });

  it('names each thumb of a range', () => {
    renderWithProviders(
      <Slider
        id="price"
        label="Price"
        value={[10, 70]}
        min={0}
        max={100}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getAllByRole('slider').map((thumb) => thumb.ariaLabel),
    ).toEqual(['Price, Minimum', 'Price, Maximum']);
  });

  it('names a slider without a visible label by its aria-label', () => {
    renderWithProviders(
      <Slider id="zoom" aria-label="Zoom" value={[0.5]} onChange={vi.fn()} />,
    );

    expect(screen.getByRole('slider', { name: 'Zoom' })).toBeInTheDocument();
  });

  describe('showValue', () => {
    /** A controlled slider that records every value it reports. */
    const ControlledSlider: React.FC<
      Omit<React.ComponentProps<typeof Slider>, 'value' | 'onChange'> & {
        initial: number[];
        onChange: (value: number[]) => void;
      }
    > = ({ initial, onChange, ...props }) => {
      const [value, setValue] = React.useState(initial);
      return (
        <Slider
          {...props}
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
      );
    };

    it('shows no value fields unless asked to', () => {
      renderWithProviders(
        <Slider id="zoom" label="Zoom" value={[0.5]} onChange={vi.fn()} />,
      );

      expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
    });

    it('applies a typed value without clamping half-typed input', async () => {
      const onChange = vi.fn();
      const { user } = renderWithProviders(
        <ControlledSlider
          id="offset"
          label="Offset"
          initial={[5]}
          min={-10}
          max={10}
          step={1}
          showValue
          onChange={onChange}
        />,
      );

      const field = screen.getByRole('spinbutton', { name: 'Offset' });
      expect(field).toHaveValue(5);

      await user.clear(field);
      await user.type(field, '-');
      // Neither the cleared field nor a lone minus sign is a value yet.
      expect(onChange).not.toHaveBeenCalled();

      await user.type(field, '7');
      expect(onChange).toHaveBeenLastCalledWith([-7]);
      expect(screen.getByRole('slider', { name: 'Offset' })).toHaveAttribute(
        'aria-valuenow',
        '-7',
      );
    });

    it('snaps and clamps the typed value on blur and Enter', async () => {
      const onChange = vi.fn();
      const { user } = renderWithProviders(
        <ControlledSlider
          id="offset"
          label="Offset"
          initial={[5]}
          min={0}
          max={10}
          step={0.5}
          showValue
          onChange={onChange}
        />,
      );

      const field = screen.getByRole('spinbutton', { name: 'Offset' });
      await user.clear(field);
      await user.type(field, '25');
      // 2 and 25 are typed on the way; 2 is valid, 25 is out of range.
      expect(onChange).toHaveBeenLastCalledWith([2]);
      expect(field).toHaveValue(25);

      await user.tab();
      expect(onChange).toHaveBeenLastCalledWith([10]);
      expect(field).toHaveValue(10);

      await user.clear(field);
      await user.type(field, '3.3{Enter}');
      expect(onChange).toHaveBeenLastCalledWith([3.5]);
      expect(field).toHaveValue(3.5);
    });

    it('falls back to the current value when the field is left empty', async () => {
      const onChange = vi.fn();
      const { user } = renderWithProviders(
        <ControlledSlider
          id="offset"
          label="Offset"
          initial={[5]}
          min={0}
          max={10}
          step={1}
          showValue
          onChange={onChange}
        />,
      );

      const field = screen.getByRole('spinbutton', { name: 'Offset' });
      await user.clear(field);
      await user.tab();

      expect(onChange).not.toHaveBeenCalled();
      expect(field).toHaveValue(5);
    });

    it('names a field per thumb and keeps a range in order', async () => {
      const onChange = vi.fn();
      const { user } = renderWithProviders(
        <ControlledSlider
          id="price"
          label="Price"
          initial={[10, 70]}
          min={0}
          max={100}
          step={1}
          minStepsBetweenThumbs={5}
          showValue
          onChange={onChange}
        />,
      );

      const fields = screen.getAllByRole('spinbutton');
      expect(fields.map((field) => field.ariaLabel)).toEqual([
        'Price, Minimum',
        'Price, Maximum',
      ]);
      const [low, high] = fields;
      expect(low).toHaveAttribute('max', '65');
      expect(high).toHaveAttribute('min', '15');

      // The minimum cannot pass the maximum less the minimum gap.
      await user.clear(low);
      await user.type(low, '90{Enter}');
      expect(onChange).toHaveBeenLastCalledWith([65, 70]);

      await user.clear(high);
      await user.type(high, '0');
      await user.tab();
      expect(onChange).toHaveBeenLastCalledWith([65, 70]);
      expect(high).toHaveValue(70);
    });
  });
});
