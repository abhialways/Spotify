// Utils
import { FC, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Components
import { Spin, Tabs } from 'antd';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { socialActions } from '../../store/slices/social';

// Components
import { SocialHeader } from './components/header/index';
import { FollowedUsersList } from './components/followedUsers/index';
import { UserSearch } from './components/userSearch/index';

interface SocialProps {}

const Social: FC<SocialProps> = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  
  const user = useAppSelector((state) => state.auth.user);
  const { followedUsers, isLoading, error } = useAppSelector((state) => state.social);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    // Fetch followed users when the component mounts
    dispatch(socialActions.fetchFollowedUsers());
  }, [user, dispatch, navigate]);

  if (!user) {
    return null;
  }

  const items = [
    {
      key: '1',
      label: 'Following',
      children: <FollowedUsersList users={followedUsers} />,
    },
    {
      key: '2',
      label: 'Find Friends',
      children: <UserSearch />,
    },
  ];

  return (
    <div>
      <SocialHeader />
      
      {isLoading && (
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Spin size="large" />
        </div>
      )}
      
      {error && (
        <div style={{ textAlign: 'center', padding: '20px', color: 'red' }}>
          Error: {error}
        </div>
      )}
      
      {!isLoading && !error && (
        <Tabs defaultActiveKey="1" items={items} />
      )}
    </div>
  );
};

export default Social;