import React, { useState } from 'react';
import { Button, Card, Col, Form, Input, Row, message } from 'antd';
import { UserAddOutlined } from '@ant-design/icons';
import { User } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  onUserAdded: (user: User) => void;
}

const AddNewUserForm: React.FC<Props> = ({ onUserAdded }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { name: string; email: string }) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const now = new Date().toISOString();
    const newUser: User = {
      id: uuidv4(),
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      roles: ['Viewer'],
      isNew: true,
      tokenUsage: 0,
      createdAt: now,
      status: 'active',
      lastActive: now,
    };
    onUserAdded(newUser);
    form.resetFields();
    message.success(`User "${newUser.name}" added successfully`);
    setLoading(false);
  };

  return (
    <Card title="Add New User" className="form-card">
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={16}>
          <Col xs={24} md={10}>
            <Form.Item
              name="name"
              label="Full Name"
              rules={[
                { required: true, message: 'Please enter a name' },
                { min: 2, message: 'Name must be at least 2 characters' },
                { max: 60, message: 'Name must be under 60 characters' },
              ]}
            >
              <Input placeholder="Jane Smith" />
            </Form.Item>
          </Col>
          <Col xs={24} md={10}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Please enter an email' },
                { type: 'email', message: 'Enter a valid email address' },
              ]}
            >
              <Input placeholder="jane@example.com" />
            </Form.Item>
          </Col>
          <Col xs={24} md={4} style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 24 }}>
            <Form.Item style={{ width: '100%', marginBottom: 0 }}>
              <Button
                type="primary"
                danger
                htmlType="submit"
                loading={loading}
                icon={<UserAddOutlined />}
                block
              >
                Add User
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
};

export default AddNewUserForm;
