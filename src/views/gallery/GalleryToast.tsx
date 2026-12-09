import Button from '@/components/core/Button';
import { toast } from '../../hooks/useToast';
import { IconCloudUpload } from '@/icons';
import { IconEmoji, IconEmojiTalkingAngry, IconThumbsUp } from '@allbin/icons';

const GalleryToast = () => {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button onClick={() => toast({ title: 'Toast!!' })}>Normal toast</Button>
      <Button onClick={() => toast.success({ title: 'Toast success!!' })}>
        Success toast
      </Button>
      <Button
        onClick={() =>
          toast.success(
            { title: 'Success 999999ms autoClose!' },
            { autoClose: 999999 },
          )
        }
      >
        Success toast (autoClose 999999ms)
      </Button>
      <Button onClick={() => toast.info({ title: 'Toast info!!' })}>
        Info toast
      </Button>
      <Button
        onClick={() =>
          toast.info({
            title: 'Toast info!!',
            icon: <IconEmoji className="size-12" />,
          })
        }
      >
        Info toast with BIG custom icon
      </Button>
      <Button
        onClick={() =>
          toast.info({
            title:
              "Toast info with a very long text that is just very long and doesn't stop. Just continues for way to loooooong!!!",
          })
        }
      >
        Very long info toast
      </Button>
      <Button onClick={() => toast.warning({ title: 'Toast warning!!' })}>
        Warning toast
      </Button>
      <Button
        onClick={() =>
          toast.warning(
            {
              title: 'A new version is available',
              description: 'Reload the page to use it.',
              action: (
                <Button
                  variant="filled"
                  size="sm"
                  onClick={() => window.location.reload()}
                >
                  Reload
                </Button>
              ),
            },
            { autoClose: false, toastId: 'gallery-reload' },
          )
        }
      >
        Warning toast with an action (Reload button, no autoClose)
      </Button>
      <Button
        onClick={() => {
          const id = toast(
            {
              title: 'Item deleted',
              action: (
                <Button
                  size="sm"
                  onClick={() => {
                    toast.dismiss(id);
                    toast.success({ title: 'Item restored' });
                  }}
                >
                  Undo
                </Button>
              ),
            },
            { autoClose: 8000 },
          );
        }}
      >
        Toast with an Undo action
      </Button>
      <Button
        onClick={() =>
          toast.warning(
            { title: 'Toast warning!! (Click me anywhere to close me)' },
            {
              closeButton: false,
              closeOnClick: true,
              autoClose: 10000,
              // A className here would replace the container's toastClassName.
              style: { cursor: 'pointer' },
            },
          )
        }
      >
        Warning toast (no close button, close on click anywhere in toast)
      </Button>
      <Button
        onClick={() =>
          toast.error(
            { title: 'Toast error with long autoClose time!' },
            { autoClose: 999999 },
          )
        }
      >
        Error toast (autoClose time 999999ms)
      </Button>
      <Button
        onClick={() =>
          toast.error({ title: 'Toast error!!' }, { autoClose: 500 })
        }
      >
        Error toast (autoClose time 500ms)
      </Button>
      <Button onClick={() => toast.error({ title: 'Toast error!!' })}>
        Error toast
      </Button>
      <Button
        onClick={() =>
          toast.info(
            {
              title: 'Info toast with a long auto close',
              description:
                'This is a description for the toast that wont disappear for a while!',
            },
            { autoClose: 999999 },
          )
        }
      >
        Info Toast with description (autoClose time 999999ms)
      </Button>
      <Button
        onClick={() =>
          toast.info({
            title: 'Title',
            description: 'This is a description for the toast!',
          })
        }
      >
        Info Toast with description
      </Button>
      <Button
        onClick={() => {
          const resolveAfter3Sec = new Promise((resolve) =>
            setTimeout(resolve, 999999),
          );
          toast.promise(resolveAfter3Sec, {
            pending: { title: 'Pending promise...' },
            success: { title: 'Promise resolved successfully!' },
            error: { title: 'Promise failed to resolve!' },
          });
        }}
      >
        Very Very long promise toast (resolves in 999999ms)
      </Button>
      <Button
        onClick={() => {
          const resolveAfter3Sec = new Promise((resolve) =>
            setTimeout(resolve, 3000),
          );
          toast.promise(resolveAfter3Sec, {
            pending: { title: 'Pending promise...' },
            success: { title: 'Promise resolved successfully!' },
            error: { title: 'Promise failed to resolve!' },
          });
        }}
      >
        Promise toast
      </Button>
      <Button
        onClick={() => {
          const resolveAfter3Sec = new Promise((resolve) =>
            setTimeout(resolve, 3000),
          );
          toast.promise(resolveAfter3Sec, {
            pending: {
              title: 'Pending promise...',
              icon: <IconCloudUpload className="size-7" />,
            },
            success: {
              title: 'Promise resolved successfully!',
              icon: <IconThumbsUp className="size-7" />,
            },
            error: {
              title: 'Promise failed to resolve!',
              icon: <IconEmojiTalkingAngry className="size-7" />,
            },
          });
        }}
      >
        Promise toast with custom icons
      </Button>
      <Button
        onClick={() => {
          const resolveAfter3Sec = new Promise((_, reject) =>
            setTimeout(reject, 3000),
          );
          toast.promise(resolveAfter3Sec, {
            pending: {
              title: 'Pending promise...',
              icon: <IconCloudUpload className="size-7" />,
            },
            success: {
              title: 'Promise resolved successfully!',
              icon: <IconThumbsUp className="size-7" />,
            },
            error: {
              title: 'Promise failed to resolve!',
              icon: <IconEmojiTalkingAngry className="size-7" />,
            },
          });
        }}
      >
        Promise toast with custom icons (Failing promise)
      </Button>
    </div>
  );
};

export default GalleryToast;
