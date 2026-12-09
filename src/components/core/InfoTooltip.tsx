import * as React from 'react';
import { useIntl } from 'react-intl';
import { Tooltip } from 'react-tooltip';
import { cn } from '@/helpers/classnames';
import { toDomId } from '@/helpers/domId';
import { IconInfoCircle } from '@/icons';
import IconButton from './IconButton';

export interface InfoTooltipProps {
  /** The explanation. Newlines start new rows. */
  content: string;
  /**
   * The button's accessible name. Defaults to "More information"; name what it
   * explains when several sit on one screen, for example "About pricing".
   */
  label?: string;
  /**
   * Base for the button, tooltip and description ids. Generated when omitted;
   * only needed when something else has to reference them.
   */
  id?: string;
  className?: string;
}

/**
 * An info icon that explains a piece of UI on hover, keyboard focus or tap.
 *
 * The trigger is a real button, so the text is reachable by keyboard. Its name
 * stays short ("More information") and the explanation is its description, so
 * screen readers read both without the name becoming a paragraph.
 */
const InfoTooltip: React.FC<InfoTooltipProps> = ({
  content,
  label,
  id,
  className,
}) => {
  const { formatMessage } = useIntl();
  const generatedId = React.useId();
  const baseId = id ?? toDomId('info', generatedId);
  const tooltipId = `${baseId}-tooltip`;
  const descriptionId = `${baseId}-description`;
  const lines = content.split('\n');

  return (
    <>
      <IconButton
        variant="ghost"
        size="sm"
        round
        // Not passed as `id`: Button would then render a second tooltip.
        data-tooltip-id={tooltipId}
        aria-label={
          label ??
          formatMessage({
            id: 'info_tooltip.label',
            defaultMessage: 'More information',
          })
        }
        aria-describedby={descriptionId}
        icon={<IconInfoCircle aria-hidden="true" />}
        className={cn(
          'shrink-0 cursor-help text-text-700 hover:text-text-900',
          className,
        )}
      />
      <span id={descriptionId} className="sr-only">
        {lines.join(' ')}
      </span>
      <Tooltip
        id={tooltipId}
        delayShow={300}
        delayHide={1}
        opacity={1}
        // A tap opens it on touch screens, where there is no hover.
        openEvents={{ mouseenter: true, focus: 'visible', click: true }}
        globalCloseEvents={{ escape: true, clickOutsideAnchor: true }}
        // Rendered next to the trigger, so a scrolling ancestor would clip it.
        // Fixed positioning takes it out of that flow.
        positionStrategy="fixed"
        className="z-60 max-w-xs"
      >
        {lines.map((line, index) => (
          <div key={index}>{line}</div>
        ))}
      </Tooltip>
    </>
  );
};

export default InfoTooltip;
