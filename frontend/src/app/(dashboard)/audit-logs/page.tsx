'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { MOCK_AUDIT_EVENTS } from '@/lib/mockData';
import { AuditEvent } from '@/types';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

export default function AuditLogsPage() {
  const { activeOrg, permissions } = useAuth();

  if (!permissions.canViewAuditLogs) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 text-center space-y-2">
        <ShieldAlert className="h-8 w-8 text-red-500 mx-auto" />
        <h2 className="text-lg font-semibold text-slate-900">Audit Access Denied</h2>
        <p className="text-sm text-slate-500">
          Only Auditors, Organization Owners, and Platform Admins can view compliance logs.
        </p>
      </div>
    );
  }

  const orgLogs = MOCK_AUDIT_EVENTS.filter((log) => log.organizationId === activeOrg.id);

  const columns: Column<AuditEvent>[] = [
    { header: 'Timestamp', accessor: 'timestamp' },
    { header: 'Actor', accessor: 'actorName' },
    {
      header: 'Entity',
      accessor: (row) => <Badge variant="default">{row.entityType}</Badge>,
    },
    { header: 'Action', accessor: 'action' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Compliance Audit Logs</h1>
        <p className="text-sm text-slate-500">
          Immutable activity trail for <span className="font-medium">{activeOrg.name}</span>
        </p>
      </div>

      <DataTable columns={columns} data={orgLogs} />
    </div>
  );
}