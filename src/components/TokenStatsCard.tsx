import React from 'react';
import { Card, Col, Progress, Row, Statistic } from 'antd';
import { CrownOutlined, TeamOutlined, ThunderboltOutlined, UserOutlined } from '@ant-design/icons';
import { TokenStats } from '../types';

interface Props {
  tokenStats: TokenStats;
  userCount: number;
  activeCount: number;
  topRole: string;
}

const TokenStatsCard: React.FC<Props> = ({ tokenStats, userCount, activeCount, topRole }) => {
  const usedPct = Math.round((tokenStats.usedTokens / tokenStats.totalTokens) * 100);
  const remainPct = Math.round((tokenStats.remainingTokens / tokenStats.totalTokens) * 100);
  const avgPerUser = userCount > 0 ? Math.round(tokenStats.usedTokens / userCount) : 0;

  return (
    <Row gutter={[16, 16]} className="stats-row">
      <Col xs={24} sm={12} lg={4}>
        <Card className="stat-card stat-card-total">
          <Statistic
            title="Total Token Usage"
            value={tokenStats.usedTokens}
            prefix={<ThunderboltOutlined />}
            suffix={`/ ${tokenStats.totalTokens.toLocaleString()}`}
          />
          <Progress percent={usedPct} status="active" strokeColor="#1890ff" />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={4}>
        <Card className="stat-card stat-card-remaining">
          <Statistic
            title="Remaining Tokens"
            value={tokenStats.remainingTokens}
            prefix={<ThunderboltOutlined />}
            valueStyle={{ color: tokenStats.remainingTokens < 20000 ? '#cf1322' : '#3f8600' }}
          />
          <Progress percent={remainPct} strokeColor="#52c41a" />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={4}>
        <Card className="stat-card stat-card-users">
          <Statistic
            title="Total Users"
            value={userCount}
            prefix={<TeamOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={4}>
        <Card className="stat-card stat-card-avg">
          <Statistic
            title="Avg Tokens / User"
            value={avgPerUser}
            prefix={<ThunderboltOutlined />}
            suffix="tokens"
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={4}>
        <Card className="stat-card stat-card-active">
          <Statistic
            title="Active Users"
            value={activeCount}
            prefix={<UserOutlined />}
            valueStyle={{ color: '#52c41a' }}
            suffix={`/ ${userCount}`}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={4}>
        <Card className="stat-card stat-card-role">
          <Statistic
            title="Most Common Role"
            value={topRole}
            prefix={<CrownOutlined />}
            valueStyle={{ color: '#722ed1', fontSize: 20 }}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default TokenStatsCard;
