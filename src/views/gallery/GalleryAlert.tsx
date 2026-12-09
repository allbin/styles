import React from 'react';
import Alert from '@/components/core/Alert';
import Button from '@/components/core/Button';
import IconButton from '@/components/core/IconButton';
import { IconXmark } from '@/icons';
import { IconEmoji } from '@allbin/icons';

const GalleryAlert: React.FC = () => {
  const [dismissed, setDismissed] = React.useState(false);

  return (
    <div>
      <h2 className="mb-4">Alerts</h2>
      <h3>Severities</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        <Alert severity="info">An info alert, announced politely.</Alert>
        <Alert severity="success">A success alert, announced politely.</Alert>
        <Alert severity="warning">
          A warning alert, announced immediately.
        </Alert>
        <Alert severity="error">An error alert, announced immediately.</Alert>
      </div>
      <h3>With title</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        <Alert severity="error" title="Could not save">
          The server did not answer. Your changes are kept; try again in a
          moment.
        </Alert>
        <Alert severity="success" title="Saved">
          The timetable is published.
        </Alert>
      </div>
      <h3>Not announced (part of the screen from the start)</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        <Alert severity="warning" announce={false}>
          Changes to this form apply to every stop on the line.
        </Alert>
      </div>
      <h3>Custom icon, no icon and an action</h3>
      <div className="mb-8 flex flex-col gap-2 rounded-md border border-primary-200 p-4">
        <Alert icon={<IconEmoji aria-hidden="true" />}>
          An info alert with a custom icon.
        </Alert>
        <Alert severity="success" icon={null}>
          A success alert without an icon.
        </Alert>
        <Alert
          severity="error"
          title="Upload failed"
          action={
            <Button size="sm" color="red">
              Retry
            </Button>
          }
        >
          The file was too large.
        </Alert>
        {dismissed ? (
          <Button className="self-start" onClick={() => setDismissed(false)}>
            Show the dismissable alert again
          </Button>
        ) : (
          <Alert
            severity="info"
            action={
              <IconButton
                variant="ghost"
                size="sm"
                round
                aria-label="Dismiss"
                icon={<IconXmark aria-hidden="true" />}
                onClick={() => setDismissed(true)}
              />
            }
          >
            A dismissable alert.
          </Alert>
        )}
      </div>
    </div>
  );
};

export default GalleryAlert;
