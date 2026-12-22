'use client';

import { useState } from 'react';
import { Activity, Download, Search } from 'lucide-react';
import { ActivityIcon } from '@/components/shared/ActivityIcon';
import { Avatar } from '@/components/shared/Avatar';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { EmptyState } from '@/components/shared/EmptyState';
import { selectClass } from '@/components/shared/FormControls';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { ROLE_LABEL } from '@/lib/constants';
import type { ActivityType } from '@/lib/types';
import { downloadFile, formatDateTime, toCsv } from '@/lib/utils';

const TYPE_LABELS: Record<ActivityType, string> = {
  auth: 'Autentikasi',
  course: 'Kursus',
  lesson: 'Materi',
  quiz: 'Kuis',
  user: 'Pengguna',
  enrollment: 'Pendaftaran',
  progress: 'Progres',
  certificate: 'Sertifikat',
};

const TYPE_TONES: Record<ActivityType, BadgeTone> = {
  auth: 'slate',
  course: 'blue',
  lesson: 'sky',
  quiz: 'violet',
  user: 'amber',
  enrollment: 'teal',
  progress: 'green',
  certificate: 'amber',
};

const TYPE_ORDER: ActivityType[] = ['auth', 'course', 'lesson', 'quiz', 'user', 'enrollment', 'progress', 'certificate'];

export function AdminActivity() {
  const { data, currentUser } = useLMS();
  const toast = useToast();
  const [typeFilter, setTypeFilter] = useState<'all' | ActivityType>('all');
  const [search, setSearch] = useState('');

  if (!currentUser) return null;

  const activities = data.activities;
  const counts = TYPE_ORDER.reduce<Record<string, number>>((accumulator, type) => {
    accumulator[type] = activities.filter((activity) => activity.type === type).length;
    return accumulator;
  }, {});

  const query = search.trim().toLowerCase();
  const filtered = activities.filter((activity) => {
    const typeOk = typeFilter === 'all' || activity.type === typeFilter;
    const searchOk =
      !query ||
      activity.actorName.toLowerCase().includes(query) ||
      activity.action.toLowerCase().includes(query) ||
      activity.detail.toLowerCase().includes(query);
    return typeOk && searchOk;
  });

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.info('Tidak ada aktivitas untuk diunduh.');
      return;
    }
    const dateStamp = new Date().toISOString().slice(0, 10);
    const rows: Array<Array<string | number>> = [
      ['Waktu', 'Pengguna', 'Peran', 'Jenis', 'Aktivitas', 'Detail'],
      ...filtered.map((activity) => [
        formatDateTime(activity.timestamp),
        activity.actorName,
        ROLE_LABEL[activity.actorRole],
        TYPE_LABELS[activity.type],
        activity.action,
        activity.detail,
      ]),
    ];
    downloadFile(`log-aktivitas-lms-${dateStamp}.csv`, toCsv(rows), 'text/csv');
    toast.success(`Log aktivitas (${filtered.length} baris) berhasil diunduh.`);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Monitoring Aktivitas"
        title="Aktivitas LMS"
        description="Telusuri jejak aktivitas seluruh pengguna: login, pengelolaan kursus dan materi, kuis, pendaftaran, serta penyelesaian materi."
        actions={
          <Button variant="outline" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Unduh Log CSV
          </Button>
        }
      />

      <Card className="mb-5 p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <label htmlFor="aktivitas-filter-jenis" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Jenis aktivitas
            </label>
            <select
              id="aktivitas-filter-jenis"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value as 'all' | ActivityType)}
              className={selectClass}
            >
              <option value="all">Semua aktivitas ({activities.length})</option>
              {TYPE_ORDER.map((type) => (
                <option key={type} value={type}>
                  {TYPE_LABELS[type]} ({counts[type] ?? 0})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="aktivitas-search" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pencarian
            </label>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama pengguna, aktivitas, atau detail..."
              className="w-full"
            />
          </div>
        </div>
      </Card>

      {activities.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="Belum ada aktivitas tercatat"
          description="Setiap tindakan pengguna, seperti masuk ke sistem, membuat kursus, atau mengerjakan kuis, akan tercatat di halaman ini."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Aktivitas tidak ditemukan"
          description="Tidak ada aktivitas yang cocok dengan jenis atau kata kunci pencarian Anda."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setTypeFilter('all');
                setSearch('');
              }}
            >
              Reset filter
            </Button>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5 sm:px-6">Waktu</th>
                  <th className="px-5 py-3.5">Pengguna</th>
                  <th className="px-5 py-3.5">Aktivitas</th>
                  <th className="px-5 py-3.5 sm:px-6">Jenis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((activity) => (
                  <tr key={activity.id} className="align-top transition hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500 sm:px-6">
                      {formatDateTime(activity.timestamp)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={activity.actorName} size="xs" className="ring-0" />
                        <div className="min-w-0">
                          <p className="whitespace-nowrap text-xs font-bold text-navy-900">{activity.actorName}</p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{ROLE_LABEL[activity.actorRole]}</p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[480px] px-5 py-4">
                      <div className="flex items-start gap-3">
                        <ActivityIcon type={activity.type} small />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-navy-900">{activity.action}</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">{activity.detail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <Badge tone={TYPE_TONES[activity.type]}>{TYPE_LABELS[activity.type]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 sm:px-6">
            Menampilkan {filtered.length} dari {activities.length} aktivitas · diurutkan dari yang terbaru
          </div>
        </Card>
      )}
    </div>
  );
}
