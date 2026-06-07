import React from 'react';
import { Card, Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

interface Props {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const SearchComponent: React.FC<Props> = ({ searchTerm, onSearchChange }) => (
  <Card className="search-card">
    <Input
      size="large"
      placeholder="Search users by name or email..."
      prefix={<SearchOutlined />}
      value={searchTerm}
      onChange={(e) => onSearchChange(e.target.value)}
      allowClear
    />
  </Card>
);

export default SearchComponent;
