import React from 'react';
import { Layout } from 'antd';

const { Header } = Layout;

const DashboardHeader: React.FC = () => (
  <Header className="dashboard-header">
    <h1 className="header-title">Admin Dashboard</h1>
    <p className="header-subtitle">Manage users, roles, and token usage</p>
  </Header>
);

export default DashboardHeader;
