import React from 'react';
import { useIntl } from 'react-intl';
import IconButton from '../core/IconButton';
import { IconProfileCircle } from '@allbin/icons';

const Profile: React.FC = () => {
  const { formatMessage } = useIntl();

  return (
    <div>
      <IconButton
        variant="filled"
        icon={<IconProfileCircle />}
        aria-label={formatMessage({
          id: 'topbar.profile',
          defaultMessage: 'Profile',
        })}
      />
    </div>
  );
};

export default Profile;
