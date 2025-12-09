// Components
import { GridItemList } from '../../../../components/Lists/list';

// Utils
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '../../../../store/store';

// Interfaces
import { useMemo, type FC } from 'react';

interface RecommendationsProps {}

export const Recommendations: FC<RecommendationsProps> = () => {
  const { t } = useTranslation(['home']);

  const user = useAppSelector((state) => state.auth.user);
  const recommendations = useAppSelector((state) => state.home.recommendations);

  const items = useMemo(() => {
    return recommendations.slice(0, 12);
  }, [recommendations]);

  if (!items || !items.length) return null;

  return (
    <div className='home'>
      <GridItemList
        items={items}
        title={t('Recommended for you')}
      />
    </div>
  );
};