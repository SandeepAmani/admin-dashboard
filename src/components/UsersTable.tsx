import React, { useMemo, useState } from 'react';
import {
  Button, Card, Checkbox, Popconfirm, Select, Space, Table, Tag, Tooltip, Typography,
} from 'antd';
import {
  CheckCircleOutlined, DeleteOutlined, DownloadOutlined, FileExcelOutlined,
  MinusCircleOutlined, PauseCircleOutlined, PlusCircleOutlined, StopOutlined,
} from '@ant-design/icons';
import { ColumnsType } from 'antd/es/table';
import * as XLSX from 'xlsx';
import { AVAILABLE_ROLES, User, UserStatus } from '../types';

interface Props {
  users: User[];
  loading: boolean;
  onAddRole: (userId: string) => void;
  onRemoveRole: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  onBulkDelete: (userIds: string[]) => void;
  onBulkAssignRole: (userIds: string[], role: string) => void;
  onStatusChange: (userId: string, status: UserStatus) => void;
}

const ROLE_COLORS: Record<string, string> = {
  Admin: 'red',
  Editor: 'blue',
  Viewer: 'green',
  Moderator: 'orange',
  Analyst: 'purple',
  Support: 'cyan',
  Developer: 'geekblue',
};

const STATUS_CONFIG: Record<UserStatus, { color: string; icon: React.ReactNode; label: string }> = {
  active: { color: 'success', icon: <CheckCircleOutlined />, label: 'Active' },
  inactive: { color: 'default', icon: <PauseCircleOutlined />, label: 'Inactive' },
  suspended: { color: 'error', icon: <StopOutlined />, label: 'Suspended' },
};

const exportCSV = (users: User[]) => {
  const headers = ['Name', 'Email', 'Roles', 'Status', 'Token Usage', 'Last Active', 'Joined'];
  const rows = users.map((u) => [
    u.name,
    u.email,
    u.roles.join('; '),
    u.status,
    u.tokenUsage,
    new Date(u.lastActive).toLocaleDateString(),
    new Date(u.createdAt).toLocaleDateString(),
  ]);
  const csv = [headers, ...rows].map((r) => r.map(String).map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'users_export.csv';
  a.click();
  URL.revokeObjectURL(url);
};

const exportExcel = (users: User[]) => {
  const data = users.map((u) => ({
    Name: u.name,
    Email: u.email,
    Roles: u.roles.join('; '),
    Status: u.status,
    'Token Usage': u.tokenUsage,
    'Last Active': new Date(u.lastActive).toLocaleDateString(),
    Joined: new Date(u.createdAt).toLocaleDateString(),
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Users');
  XLSX.writeFile(wb, 'users_export.xlsx');
};

const UsersTable: React.FC<Props> = ({
  users, loading, onAddRole, onRemoveRole, onDeleteUser,
  onBulkDelete, onBulkAssignRole, onStatusChange,
}) => {
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [roleFilter, setRoleFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<UserStatus | 'all'>('all');
  const [bulkRole, setBulkRole] = useState<string | undefined>();

  const filteredUsers = useMemo(() => {
    let result = users;
    if (roleFilter.length > 0) {
      result = result.filter((u) => roleFilter.every((r) => u.roles.includes(r)));
    }
    if (statusFilter !== 'all') {
      result = result.filter((u) => u.status === statusFilter);
    }
    return result;
  }, [users, roleFilter, statusFilter]);

  const allSelected = filteredUsers.length > 0 && selectedKeys.length === filteredUsers.length;
  const someSelected = selectedKeys.length > 0 && !allSelected;

  const toggleSelectAll = () => {
    setSelectedKeys(allSelected ? [] : filteredUsers.map((u) => u.id));
  };

  const columns: ColumnsType<User> = [
    {
      title: (
        <Checkbox
          checked={allSelected}
          indeterminate={someSelected}
          onChange={toggleSelectAll}
        />
      ),
      key: 'select',
      width: 40,
      render: (_: unknown, record: User) => (
        <Checkbox
          checked={selectedKeys.includes(record.id)}
          onChange={(e) => {
            setSelectedKeys(e.target.checked
              ? [...selectedKeys, record.id]
              : selectedKeys.filter((k) => k !== record.id));
          }}
        />
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name: string, record: User) => (
        <Space>
          {name}
          {record.isNew && <Tag color="cyan">NEW</Tag>}
        </Space>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: (a, b) => a.email.localeCompare(b.email),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      sorter: (a, b) => a.status.localeCompare(b.status),
      render: (status: UserStatus, record: User) => {
        return (
          <Select
            value={status}
            size="small"
            style={{ width: 120 }}
            onChange={(val) => onStatusChange(record.id, val as UserStatus)}
            options={[
              { value: 'active', label: <Tag icon={STATUS_CONFIG.active.icon} color="success">Active</Tag> },
              { value: 'inactive', label: <Tag icon={STATUS_CONFIG.inactive.icon} color="default">Inactive</Tag> },
              { value: 'suspended', label: <Tag icon={STATUS_CONFIG.suspended.icon} color="error">Suspended</Tag> },
            ]}
          />
        );
      },
    },
    {
      title: 'Roles',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <>
          {roles.map((role) => (
            <Tag color={ROLE_COLORS[role] ?? 'default'} key={role}>
              {role}
            </Tag>
          ))}
        </>
      ),
    },
    {
      title: 'Token Usage',
      dataIndex: 'tokenUsage',
      key: 'tokenUsage',
      sorter: (a, b) => a.tokenUsage - b.tokenUsage,
      render: (v: number) => v.toLocaleString(),
    },
    {
      title: 'Last Active',
      dataIndex: 'lastActive',
      key: 'lastActive',
      sorter: (a, b) => new Date(a.lastActive).getTime() - new Date(b.lastActive).getTime(),
      render: (v: string) => new Date(v).toLocaleDateString(),
    },
    {
      title: 'Joined',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (v: string) => new Date(v).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: User) => (
        <Space>
          <Tooltip title="Add Role">
            <Button size="small" icon={<PlusCircleOutlined />} onClick={() => onAddRole(record.id)} />
          </Tooltip>
          <Tooltip title="Edit Roles">
            <Button
              size="small"
              icon={<MinusCircleOutlined />}
              onClick={() => onRemoveRole(record.id)}
              disabled={record.roles.length === 0}
            />
          </Tooltip>
          <Popconfirm
            title="Delete this user?"
            description="This action cannot be undone."
            onConfirm={() => onDeleteUser(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete">
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      className="users-table-card"
      title={
        <Space wrap>
          <span>Users ({filteredUsers.length}{users.length !== filteredUsers.length ? ` / ${users.length}` : ''})</span>
        </Space>
      }
      extra={
        <Space wrap>
          <Button icon={<DownloadOutlined />} size="small" onClick={() => exportCSV(filteredUsers)}>
            CSV
          </Button>
          <Button icon={<FileExcelOutlined />} size="small" onClick={() => exportExcel(filteredUsers)}>
            Excel
          </Button>
        </Space>
      }
    >
      {/* Filters */}
      <div className="table-filters">
        <Space wrap>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>Filter by role:</Typography.Text>
          {AVAILABLE_ROLES.map((role) => (
            <Tag.CheckableTag
              key={role}
              checked={roleFilter.includes(role)}
              onChange={(checked) =>
                setRoleFilter(checked ? [...roleFilter, role] : roleFilter.filter((r) => r !== role))
              }
              style={{ cursor: 'pointer', fontSize: 13 }}
            >
              {role}
            </Tag.CheckableTag>
          ))}
          {roleFilter.length > 0 && (
            <Button size="small" type="link" onClick={() => setRoleFilter([])}>Clear</Button>
          )}
        </Space>
        <Space wrap style={{ marginTop: 8 }}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>Status:</Typography.Text>
          {(['all', 'active', 'inactive', 'suspended'] as const).map((s) => (
            <Tag.CheckableTag
              key={s}
              checked={statusFilter === s}
              onChange={() => setStatusFilter(s)}
              style={{ cursor: 'pointer', fontSize: 13, textTransform: 'capitalize' }}
            >
              {s === 'all' ? 'All' : STATUS_CONFIG[s].label}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      {/* Bulk actions bar */}
      {selectedKeys.length > 0 && (
        <div className="bulk-actions-bar">
          <Space wrap>
            <Typography.Text strong>{selectedKeys.length} selected</Typography.Text>
            <Select
              placeholder="Assign role…"
              size="small"
              style={{ width: 150 }}
              value={bulkRole}
              onChange={setBulkRole}
              options={AVAILABLE_ROLES.map((r) => ({ value: r, label: r }))}
            />
            <Button
              size="small"
              type="primary"
              disabled={!bulkRole}
              onClick={() => {
                if (bulkRole) { onBulkAssignRole(selectedKeys, bulkRole); setBulkRole(undefined); }
              }}
            >
              Assign Role
            </Button>
            <Popconfirm
              title={`Delete ${selectedKeys.length} user(s)?`}
              description="This action cannot be undone."
              onConfirm={() => { onBulkDelete(selectedKeys); setSelectedKeys([]); }}
              okText="Yes"
              cancelText="No"
            >
              <Button size="small" danger icon={<DeleteOutlined />}>
                Delete Selected
              </Button>
            </Popconfirm>
            <Button size="small" onClick={() => setSelectedKeys([])}>Clear selection</Button>
          </Space>
        </div>
      )}

      <Table
        columns={columns}
        dataSource={filteredUsers}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 8, showSizeChanger: true, pageSizeOptions: ['8', '16', '32'] }}
        scroll={{ x: 900 }}
        rowClassName={(record) => record.status === 'suspended' ? 'row-suspended' : ''}
      />
    </Card>
  );
};

export default UsersTable;
