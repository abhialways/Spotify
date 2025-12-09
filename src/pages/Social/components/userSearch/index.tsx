// Utils
import { FC, useState } from 'react';

// Components
import { Input, Button, List, Avatar, Card, Typography, Spin } from 'antd';
import { UserOutlined, SearchOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '../../../../store/store';
import { socialActions } from '../../../../store/slices/social';

// Interfaces
import type { User } from '../../../../interfaces/user';

const { Text } = Typography;

interface UserSearchProps {}

export const UserSearch: FC<UserSearchProps> = () => {
  const dispatch = useAppDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const followedUsers = useAppSelector((state) => state.social.followedUsers);
  
  // Check if a user is already followed
  const isUserFollowed = (userId: string) => {
    return followedUsers.some(user => user.id === userId);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setIsLoading(true);
    try {
      // In a real implementation, we would search for users
      // For now, we'll simulate with a placeholder
      // TODO: Implement actual user search when Spotify provides this endpoint
      setTimeout(() => {
        setSearchResults([
          {
            id: 'user1',
            display_name: 'John Doe',
            followers: { total: 1200, href: null },
            images: [
              { url: '', height: 300, width: 300 },
              { url: '', height: 64, width: 64 }
            ],
          } as unknown as User,
          {
            id: 'user2',
            display_name: 'Jane Smith',
            followers: { total: 800, href: null },
            images: [
              { url: '', height: 300, width: 300 },
              { url: '', height: 64, width: 64 }
            ],
          } as unknown as User,
        ]);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Search error:', error);
      setIsLoading(false);
    }
  };

  const handleFollow = (userId: string) => {
    dispatch(socialActions.followUser(userId));
  };

  return (
    <div className="user-search">
      <div style={{ marginBottom: 20, display: 'flex', gap: 10 }}>
        <Input
          placeholder="Search for users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onPressEnter={handleSearch}
          suffix={<SearchOutlined />}
        />
        <Button type="primary" onClick={handleSearch}>
          Search
        </Button>
      </div>
      
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Spin size="large" />
        </div>
      ) : (
        <List
          dataSource={searchResults}
          renderItem={user => (
            <List.Item>
              <Card style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                    {user.images && user.images.length > 0 ? (
                      <Avatar size={50} src={user.images[0].url} />
                    ) : (
                      <Avatar size={50} icon={<UserOutlined />} />
                    )}
                    <div>
                      <Text strong>{user.display_name || user.id}</Text>
                      <br />
                      <Text type="secondary">{user.followers?.total} followers</Text>
                    </div>
                  </div>
                  <Button
                    type={isUserFollowed(user.id || '') ? "default" : "primary"}
                    onClick={() => user.id && handleFollow(user.id)}
                    disabled={isUserFollowed(user.id || '')}
                  >
                    {isUserFollowed(user.id || '') ? 'Following' : 'Follow'}
                  </Button>
                </div>
              </Card>
            </List.Item>
          )}
        />
      )}
    </div>
  );
};