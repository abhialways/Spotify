// Utils
import { FC, useEffect } from 'react';

// Components
import { Row, Col, Card, Avatar, Typography, Button, Spin } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '../../../../store/store';
import { socialActions } from '../../../../store/slices/social';

// Interfaces
import type { User } from '../../../../interfaces/user';

const { Title, Text } = Typography;

interface FollowedUsersListProps {
  users: User[];
}

export const FollowedUsersList: FC<FollowedUsersListProps> = ({ users }) => {
  const dispatch = useAppDispatch();
  const { userPlaylists, isLoading } = useAppSelector((state) => state.social);
  
  // Fetch playlists for each followed user
  useEffect(() => {
    users.forEach(user => {
      if (!userPlaylists[user.id]) {
        dispatch(socialActions.fetchUserPlaylists(user.id));
      }
    });
  }, [users, userPlaylists, dispatch]);

  const handleUnfollow = (userId: string) => {
    dispatch(socialActions.unfollowUser(userId));
  };

  if (users.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '50px 0' }}>
        <Text>You're not following anyone yet.</Text>
      </div>
    );
  }

  return (
    <div className="followed-users-list">
      <Title level={3}>Following ({users.length})</Title>
      <Row gutter={[24, 24]}>
        {users.map(user => {
          const playlists = userPlaylists[user.id] || [];
          
          return (
            <Col xs={24} sm={12} md={8} lg={6} key={user.id}>
              <Card 
                cover={
                  user.images && user.images.length > 0 ? (
                    <img 
                      alt={user.display_name} 
                      src={user.images[0].url} 
                      style={{ height: 150, objectFit: 'cover' }} 
                    />
                  ) : (
                    <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f0f0' }}>
                      <Avatar size={64} icon={<UserOutlined />} />
                    </div>
                  )
                }
                actions={[
                  <Button 
                    type="primary" 
                    danger 
                    onClick={() => handleUnfollow(user.id)}
                  >
                    Unfollow
                  </Button>
                ]}
              >
                <Card.Meta
                  title={user.display_name || user.id}
                  description={
                    <>
                      <div>{user.followers?.total ? `${user.followers.total} followers` : ''}</div>
                      <div>{playlists.length} public playlists</div>
                    </>
                  }
                />
                
                {isLoading && playlists.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Spin size="small" />
                  </div>
                )}
                
                {playlists.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <Text strong>Recent Playlists:</Text>
                    <ul style={{ paddingLeft: 20, maxHeight: 100, overflowY: 'auto' }}>
                      {playlists.slice(0, 3).map(playlist => (
                        <li key={playlist.id} style={{ fontSize: '12px', margin: '2px 0' }}>
                          {playlist.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
};