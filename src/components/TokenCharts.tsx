import React, { useMemo } from 'react';
import { Card, Col, Progress, Row, Typography } from 'antd';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line, Pie, Radar } from 'react-chartjs-2';
import { TokenStats, User } from '../types';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Title,
  Tooltip
);

interface Props {
  users: User[];
  tokenStats: TokenStats;
}

const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF'];

const TokenCharts: React.FC<Props> = ({ users, tokenStats }) => {
  const roleDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    users.forEach((u) => u.roles.forEach((r) => { counts[r] = (counts[r] ?? 0) + 1; }));
    return counts;
  }, [users]);

  const topUsersData = useMemo(
    () => [...users].sort((a, b) => b.tokenUsage - a.tokenUsage).slice(0, 5),
    [users]
  );

  const trendData = useMemo(() => {
    const sorted = [...users].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    let cumulative = 0;
    return sorted.map((u) => {
      cumulative += u.tokenUsage;
      return { label: u.name.split(' ')[0], value: cumulative };
    });
  }, [users]);

  const statusCounts = useMemo(() => {
    const counts = { active: 0, inactive: 0, suspended: 0 };
    users.forEach((u) => { counts[u.status] = (counts[u.status] ?? 0) + 1; });
    return counts;
  }, [users]);

  // Radar: role coverage per top-5 user
  const radarLabels = Object.keys(roleDistribution);
  const radarDatasets = topUsersData.map((u, i) => ({
    label: u.name.split(' ')[0],
    data: radarLabels.map((role) => (u.roles.includes(role) ? 1 : 0)),
    backgroundColor: COLORS[i % COLORS.length] + '33',
    borderColor: COLORS[i % COLORS.length],
    pointBackgroundColor: COLORS[i % COLORS.length],
  }));

  const pieData = {
    labels: Object.keys(roleDistribution),
    datasets: [{ data: Object.values(roleDistribution), backgroundColor: COLORS }],
  };

  const doughnutData = {
    labels: ['Active', 'Inactive', 'Suspended'],
    datasets: [{
      data: [statusCounts.active, statusCounts.inactive, statusCounts.suspended],
      backgroundColor: ['#52c41a', '#bfbfbf', '#ff4d4f'],
    }],
  };

  const barData = {
    labels: topUsersData.map((u) => u.name.split(' ')[0]),
    datasets: [{ label: 'Token Usage', data: topUsersData.map((u) => u.tokenUsage), backgroundColor: '#36A2EB' }],
  };

  const lineData = {
    labels: trendData.map((d) => d.label),
    datasets: [{
      label: 'Cumulative Tokens',
      data: trendData.map((d) => d.value),
      borderColor: '#FF6384',
      backgroundColor: 'rgba(255,99,132,0.1)',
      tension: 0.3,
      fill: true,
    }],
  };

  const barOptions = { indexAxis: 'y' as const, plugins: { legend: { display: false } }, responsive: true };
  const lineOptions = { responsive: true, plugins: { legend: { display: false } } };
  const radarOptions = { responsive: true, scales: { r: { min: 0, max: 1, ticks: { stepSize: 1 } } } };

  return (
    <Row gutter={[16, 16]} className="charts-row">
      <Col xs={24} md={12} lg={6}>
        <Card title="Role Distribution" className="chart-card">
          {Object.keys(roleDistribution).length > 0 ? (
            <Pie data={pieData} />
          ) : (
            <Typography.Text type="secondary">No roles assigned yet.</Typography.Text>
          )}
        </Card>
      </Col>
      <Col xs={24} md={12} lg={6}>
        <Card title="User Status Breakdown" className="chart-card">
          {users.length > 0 ? (
            <Doughnut
              data={doughnutData}
              options={{ plugins: { legend: { position: 'bottom' } } }}
            />
          ) : (
            <Typography.Text type="secondary">No users yet.</Typography.Text>
          )}
        </Card>
      </Col>
      <Col xs={24} md={12} lg={6}>
        <Card title="Top 5 Users by Tokens" className="chart-card">
          {topUsersData.length > 0 ? (
            <Bar data={barData} options={barOptions} />
          ) : (
            <Typography.Text type="secondary">No token data yet.</Typography.Text>
          )}
        </Card>
      </Col>
      <Col xs={24} md={12} lg={6}>
        <Card title="Token Trend" className="chart-card">
          {trendData.length > 0 ? (
            <Line data={lineData} options={lineOptions} />
          ) : (
            <Typography.Text type="secondary">No data yet.</Typography.Text>
          )}
        </Card>
      </Col>
      <Col xs={24} md={12} lg={12}>
        <Card title="Role Coverage (Top 5 Users)" className="chart-card">
          {radarLabels.length > 0 && topUsersData.length > 0 ? (
            <div style={{ maxWidth: 400, margin: '0 auto' }}>
              <Radar data={{ labels: radarLabels, datasets: radarDatasets }} options={radarOptions} />
            </div>
          ) : (
            <Typography.Text type="secondary">Not enough data.</Typography.Text>
          )}
        </Card>
      </Col>
      <Col xs={24} md={12} lg={12}>
        <Card title="Per-User Token Breakdown" className="chart-card">
          <div className="user-token-grid">
            {users.slice(0, 8).map((u) => {
              const pct = tokenStats.totalTokens > 0
                ? Math.round((u.tokenUsage / tokenStats.totalTokens) * 100)
                : 0;
              return (
                <div key={u.id} className="user-token-item">
                  <div className="user-token-header">
                    <Typography.Text ellipsis style={{ maxWidth: 160 }}>{u.name}</Typography.Text>
                    <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                      {u.tokenUsage.toLocaleString()}
                    </Typography.Text>
                  </div>
                  <Progress percent={pct} size="small" showInfo={false} />
                </div>
              );
            })}
          </div>
        </Card>
      </Col>
    </Row>
  );
};

export default TokenCharts;
