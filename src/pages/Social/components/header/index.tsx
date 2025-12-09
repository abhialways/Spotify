// Utils
import { FC } from 'react';

// Components
import { useTranslation } from 'react-i18next';

interface SocialHeaderProps {}

export const SocialHeader: FC<SocialHeaderProps> = () => {
  const { t } = useTranslation(['social']);
  
  return (
    <div className="social-header">
      <h1>{t('Social')}</h1>
      <p>{t('See what your friends are listening to')}</p>
    </div>
  );
};