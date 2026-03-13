import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout, Typography, Space, Table, Tag, Button } from '@/components/system';
import { useNotifications, useMarkAsRead, useMarkAllAsRead } from '@/hooks/useNotifications';
import type { Notification } from '@/api/notifications/types';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import styles from './styles.module.scss';

const { Title } = Typography;
const { Content } = Layout;

const DEFAULT_PAGE_SIZE = 20;

export const Overview = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const { data, isLoading } = useNotifications(page, pageSize);
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  const columns: ColumnsType<Notification> = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 160,
      render: (type: string) => <Tag>{type.replace(/_/g, ' ')}</Tag>,
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
    },
    {
      title: 'Status',
      dataIndex: 'readAt',
      key: 'status',
      width: 100,
      render: (readAt: string | null) =>
        readAt ? <Tag color="green">Read</Tag> : <Tag>Unread</Tag>,
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('MMM D, YYYY h:mm A'),
    },
    {
      title: 'Action',
      key: 'action',
      width: 140,
      render: (_, record) => (
        <Button
          size="small"
          type="link"
          disabled={!!record.readAt}
          loading={markAsRead.isPending && markAsRead.variables === record.id}
          onClick={() => markAsRead.mutate(record.id)}
        >
          Mark as read
        </Button>
      ),
    },
  ];

  return (
    <Layout className={styles.container}>
      <Content className={styles.content}>
        <div className={styles.header}>
          <Space
            className={styles.headerSpace}
            direction="vertical"
            size="small"
          >
            <div className={styles.headerContent}>
              <Title level={2}>Notifications</Title>
              <Space>
                <Button
                  type="primary"
                  loading={markAllAsRead.isPending}
                  onClick={() => markAllAsRead.mutate()}
                >
                  Mark all as read
                </Button>
                <Link to="/">Home</Link>
              </Space>
            </div>
          </Space>
        </div>
        <Table<Notification>
          rowKey="id"
          columns={columns}
          dataSource={data?.notifications}
          loading={isLoading}
          pagination={{
            current: page,
            pageSize,
            total: data?.total ?? 0,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            onChange: (newPage, newPageSize) => {
              setPage(newPageSize !== pageSize ? 1 : newPage);
              setPageSize(newPageSize);
            },
          }}
        />
      </Content>
    </Layout>
  );
};
