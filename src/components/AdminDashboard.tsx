import React, { useMemo, useState } from 'react';
import { Col, Layout, Row } from 'antd';
import { RoleModalState, TOTAL_TOKENS, TokenStats, User, UserStatus } from '../types';
import DashboardHeader from './DashboardHeader';
import TokenStatsCard from './TokenStatsCard';
import AddNewUserForm from './AddNewUserForm';
import SearchComponent from './SearchComponent';
import UsersTable from './UsersTable';
import TokenCharts from './TokenCharts';
import RoleModal from './RoleModal';
import '../AdminDashboard.css';

const { Content } = Layout;

const SEED_USERS: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', roles: ['Admin', 'Editor'], isNew: false, tokenUsage: 28400, createdAt: '2025-01-10T00:00:00Z', status: 'active', lastActive: '2026-06-05T10:00:00Z' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', roles: ['Viewer'], isNew: false, tokenUsage: 12300, createdAt: '2025-02-14T00:00:00Z', status: 'inactive', lastActive: '2026-03-01T08:00:00Z' },
  { id: '3', name: 'Carol White', email: 'carol@example.com', roles: ['Editor', 'Analyst'], isNew: false, tokenUsage: 19750, createdAt: '2025-03-05T00:00:00Z', status: 'active', lastActive: '2026-06-06T14:30:00Z' },
  { id: '4', name: 'David Lee', email: 'david@example.com', roles: ['Moderator', 'Support'], isNew: false, tokenUsage: 8200, createdAt: '2025-04-22T00:00:00Z', status: 'suspended', lastActive: '2026-01-15T09:00:00Z' },
  { id: '5', name: 'Eva Martinez', email: 'eva@example.com', roles: ['Viewer', 'Analyst', 'Developer'], isNew: false, tokenUsage: 5100, createdAt: '2025-05-30T00:00:00Z', status: 'active', lastActive: '2026-06-07T07:45:00Z' },
];

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>(SEED_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [tableLoading, setTableLoading] = useState(false);
  const [roleModal, setRoleModal] = useState<RoleModalState>({ isOpen: false, userId: null, action: null });

  const tokenStats = useMemo<TokenStats>(() => {
    const usedTokens = users.reduce((sum, u) => sum + u.tokenUsage, 0);
    return { totalTokens: TOTAL_TOKENS, usedTokens, remainingTokens: TOTAL_TOKENS - usedTokens };
  }, [users]);

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.email.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [users, searchTerm]
  );

  const activeCount = useMemo(() => users.filter((u) => u.status === 'active').length, [users]);

  const topRole = useMemo(() => {
    const counts: Record<string, number> = {};
    users.forEach((u) => u.roles.forEach((r) => { counts[r] = (counts[r] ?? 0) + 1; }));
    const entries = Object.entries(counts);
    if (entries.length === 0) return '—';
    return entries.sort((a, b) => b[1] - a[1])[0][0];
  }, [users]);

  const handleAddUser = (user: User) => {
    setUsers((prev) => [user, ...prev]);
  };

  const handleDeleteUser = async (userId: string) => {
    setTableLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    setTableLoading(false);
  };

  const handleBulkDelete = async (userIds: string[]) => {
    setTableLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    setUsers((prev) => prev.filter((u) => !userIds.includes(u.id)));
    setTableLoading(false);
  };

  const handleBulkAssignRole = (userIds: string[], role: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        userIds.includes(u.id) && !u.roles.includes(role)
          ? { ...u, roles: [...u.roles, role] }
          : u
      )
    );
  };

  const handleStatusChange = (userId: string, status: UserStatus) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
  };

  const handleAddRole = (userId: string) => {
    setRoleModal({ isOpen: true, userId, action: 'add' });
  };

  const handleRemoveRole = (userId: string) => {
    setRoleModal({ isOpen: true, userId, action: 'remove' });
  };

  const handleRoleAdd = (userId: string, role: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId && !u.roles.includes(role) ? { ...u, roles: [...u.roles, role] } : u))
    );
  };

  const handleRoleRemove = (userId: string, role: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, roles: u.roles.filter((r) => r !== role) } : u))
    );
  };

  const closeModal = () => setRoleModal({ isOpen: false, userId: null, action: null });

  const modalUser = users.find((u) => u.id === roleModal.userId);

  return (
    <Layout className="admin-layout">
      <DashboardHeader />
      <Content className="admin-content">
        <div className="dashboard-container">
          <TokenStatsCard
            tokenStats={tokenStats}
            userCount={users.length}
            activeCount={activeCount}
            topRole={topRole}
          />
          <AddNewUserForm onUserAdded={handleAddUser} />
          <SearchComponent searchTerm={searchTerm} onSearchChange={setSearchTerm} />
          <UsersTable
            users={filteredUsers}
            loading={tableLoading}
            onAddRole={handleAddRole}
            onRemoveRole={handleRemoveRole}
            onDeleteUser={handleDeleteUser}
            onBulkDelete={handleBulkDelete}
            onBulkAssignRole={handleBulkAssignRole}
            onStatusChange={handleStatusChange}
          />
          <TokenCharts users={users} tokenStats={tokenStats} />
        </div>
      </Content>
      <RoleModal
        isOpen={roleModal.isOpen}
        userId={roleModal.userId}
        action={roleModal.action}
        user={modalUser}
        onAddRole={handleRoleAdd}
        onRemoveRole={handleRoleRemove}
        onClose={closeModal}
      />
    </Layout>
  );
};

export default AdminDashboard;
