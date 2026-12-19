'use client';

import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import SectionCard from '@/components/admin/SectionCard';
import { authApi } from '@/lib/api/admin';
import { errorMessage } from '@/lib/api/client';
import { dateTime } from '@/lib/format';
import type { LoginLog, Page } from '@/lib/api/types';

const BLEED = { xs: -2, md: -2.5 };
const EDGE = { xs: 2, md: 2.5 };

function Result({ success }: { success: boolean }) {
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 600, color: success ? '#15803d' : '#b91c1c' }}>
      <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'currentColor' }} />
      {success ? 'Success' : 'Failed'}
    </Box>
  );
}

export default function LoginHistoryCard() {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [data, setData] = useState<Page<LoginLog> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authApi.loginLogs(page, size).then(setData).catch((err) => setError(errorMessage(err)));
  }, [page, size]);

  return (
    <SectionCard icon={<HistoryOutlined />} title="Login history" subtitle="Every password and PIN attempt on this admin account.">
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ overflowX: 'auto', mx: BLEED }}>
        <Table size="small" sx={{ '& td, & th': { borderColor: '#f1f1f4' }, '& tr > :first-of-type': { pl: EDGE }, '& tr > :last-child': { pr: EDGE } }}>
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Step</TableCell>
              <TableCell>Result</TableCell>
              <TableCell>IP address</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!data && !error && [0, 1, 2].map((i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton /></TableCell></TableRow>)}
            {data?.content.length === 0 && (
              <TableRow><TableCell colSpan={5}><Typography fontSize={13.5} color="text.secondary" textAlign="center" sx={{ py: 2 }}>No sign-ins yet</Typography></TableCell></TableRow>
            )}
            {data?.content.map((l) => (
              <TableRow key={l.id} hover>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{dateTime(l.createdAt)}</TableCell>
                <TableCell>{l.email ?? '—'}</TableCell>
                <TableCell>{l.step === 'PIN' ? 'PIN' : 'Password'}</TableCell>
                <TableCell><Result success={l.success} /></TableCell>
                <TableCell className="mono" sx={{ color: 'text.secondary' }}>{l.ip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
      {data && (
        <TablePagination component="div" count={data.totalElements} page={page} rowsPerPage={size} rowsPerPageOptions={[10, 25, 50]}
          onPageChange={(_, p) => setPage(p)} onRowsPerPageChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}
          sx={{ mx: BLEED, mb: -1, borderTop: '1px solid #f1f1f4' }} />
      )}
    </SectionCard>
  );
}
