import { toast as t, ToastOptions, Id } from 'react-toastify';
import { ToastMsg, ToastMsgProps } from '../components/core/Toast';
import {
  IconCheckCircle,
  IconExclamationTriangle,
  IconInfoCircle,
  IconXMarkCircle,
} from '@/icons';
import { Spinner } from '../components/core/Spinner';

const icons = {
  success: <IconCheckCircle className="size-7" aria-hidden="true" />,
  error: <IconXMarkCircle className="size-7" aria-hidden="true" />,
  info: <IconInfoCircle className="size-7" aria-hidden="true" />,
  warning: <IconExclamationTriangle className="size-7" aria-hidden="true" />,
  pending: <Spinner className="mx-0.5 mt-0.5 size-6" />,
  default: undefined,
};

// react-toastify gives every toast role="alert" by default, which interrupts
// the screen reader. Only errors need that; the rest are polite status messages.
const defaultToast = (props: ToastMsgProps, options?: ToastOptions): Id =>
  t(<ToastMsg {...props} icon={props.icon ?? icons.default} />, {
    role: 'status',
    ...options,
  });
const successToast = (props: ToastMsgProps, options?: ToastOptions): Id =>
  t.success(<ToastMsg {...props} icon={props.icon ?? icons.success} />, {
    role: 'status',
    ...options,
  });
const infoToast = (props: ToastMsgProps, options?: ToastOptions): Id =>
  t.info(<ToastMsg {...props} icon={props.icon ?? icons.info} />, {
    role: 'status',
    ...options,
  });
const warningToast = (props: ToastMsgProps, options?: ToastOptions): Id =>
  t.warning(<ToastMsg {...props} icon={props.icon ?? icons.warning} />, {
    role: 'status',
    ...options,
  });
const errorToast = (props: ToastMsgProps, options?: ToastOptions): Id =>
  t.error(<ToastMsg {...props} icon={props.icon ?? icons.error} />, {
    role: 'alert',
    ...options,
    autoClose: options?.autoClose || false,
  });
const promiseToast = <TData = unknown,>(
  promise: Promise<TData>,
  props: {
    pending: ToastMsgProps;
    success: ToastMsgProps;
    error: ToastMsgProps;
  },
  options?: ToastOptions,
) =>
  t.promise(
    promise,
    {
      pending: {
        render() {
          return (
            <ToastMsg
              {...props.pending}
              icon={props.pending.icon ?? icons.pending}
            />
          );
        },
        role: 'status',
      },
      success: {
        render() {
          return (
            <ToastMsg
              {...props.success}
              icon={props.success.icon ?? icons.success}
            />
          );
        },
        role: 'status',
      },
      error: {
        render() {
          return (
            <ToastMsg {...props.error} icon={props.error.icon ?? icons.error} />
          );
        },
        role: 'alert',
      },
    },
    options,
  );

export const toast = Object.assign(defaultToast, {
  success: successToast,
  info: infoToast,
  warning: warningToast,
  error: errorToast,
  promise: promiseToast,
  dismiss: t.dismiss,
});
