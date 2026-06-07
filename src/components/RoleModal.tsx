import React from 'react';
import { Button, Modal, Space, Tag, Typography } from 'antd';
import { AVAILABLE_ROLES, User } from '../types';

interface Props {
  isOpen: boolean;
  userId: string | null;
  action: 'add' | 'remove' | null;
  user: User | undefined;
  onAddRole: (userId: string, role: string) => void;
  onRemoveRole: (userId: string, role: string) => void;
  onClose: () => void;
}

const RoleModal: React.FC<Props> = ({ isOpen, userId, action, user, onAddRole, onRemoveRole, onClose }) => {
  if (!user || !userId || !action) return null;

  const availableToAdd = AVAILABLE_ROLES.filter((r) => !user.roles.includes(r));
  const roles = action === 'add' ? availableToAdd : user.roles;

  const handleClick = (role: string) => {
    if (action === 'add') onAddRole(userId, role);
    else onRemoveRole(userId, role);
  };

  return (
    <Modal
      open={isOpen}
      title={`${action === 'add' ? 'Add Role to' : 'Remove Role from'} ${user.name}`}
      onCancel={onClose}
      footer={
        <Button onClick={onClose}>Close</Button>
      }
      className="role-modal"
    >
      {roles.length === 0 ? (
        <Typography.Text type="secondary">
          {action === 'add' ? 'All roles already assigned.' : 'No roles to remove.'}
        </Typography.Text>
      ) : (
        <div className="role-list">
          <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
            Click a role to {action} it:
          </Typography.Text>
          <Space wrap>
            {roles.map((role) => (
              <Tag
                key={role}
                color={action === 'add' ? 'blue' : 'red'}
                style={{ cursor: 'pointer', fontSize: 14, padding: '4px 12px' }}
                onClick={() => handleClick(role)}
              >
                {role}
              </Tag>
            ))}
          </Space>
        </div>
      )}
    </Modal>
  );
};

export default RoleModal;
