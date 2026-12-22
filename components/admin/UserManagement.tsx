'use client';

import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { Avatar } from '@/components/shared/Avatar';
import { Badge, type BadgeTone } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { selectClass } from '@/components/shared/FormControls';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import { ROLE_LABEL } from '@/lib/constants';
import type { Role, User, UserStatus } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { UserFormModal } from '@/components/admin/UserFormModal';

const ROLE_TONES: Record<Role, BadgeTone> = {
  admin: 'violet',
  teacher: 'blue',
  student: 'sky',
};

export function UserManagement({ fixedRole }: { fixedRole?: Role }) {
  const { data, currentUser, deleteUser } = useLMS();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);

  const scopedUsers = useMemo(
    () =>
      data.users
        .filter((user) => (fixedRole ? user.role === fixedRole : true))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [data.users, fixedRole],
  );

  if (!currentUser) return null;

  const title = fixedRole === 'teacher' ? 'Manajemen Guru' : fixedRole === 'student' ? 'Manajemen Siswa' : 'Manajemen Pengguna';
  const description =
    fixedRole === 'teacher'
      ? 'Kelola akun guru yang mengampu kursus di LKP Binar Komputer Tegal. Guru dengan kursus aktif tidak dapat dihapus sebelum kursusnya dipindahkan.'
      : fixedRole === 'student'
        ? 'Kelola akun siswa yang mengikuti kursus. Menghapus siswa juga menghapus pendaftaran, progres, dan riwayat nilainya.'
        : 'Kelola seluruh akun pengguna LMS: administrator, guru, dan siswa. Tambahkan akun baru, perbarui data, atur status, atau hapus akun.';

  const query = search.trim().toLowerCase();
  const filtered = scopedUsers.filter((user) => {
    const roleOk = fixedRole ? true : roleFilter === 'all' || user.role === roleFilter;
    const statusOk = statusFilter === 'all' || user.status === statusFilter;
    const searchOk =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.phone.toLowerCase().includes(query) ||
      user.bio.toLowerCase().includes(query);
    return roleOk && statusOk && searchOk;
  });

  const activeCount = scopedUsers.filter((user) => user.status === 'active').length;
  const inactiveCount = scopedUsers.length - activeCount;

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    setModalOpen(true);
  };

  const handleDelete = () => {
    if (!deleting) return;
    const result = deleteUser(deleting.id);
    if (result.ok) {
      toast.success(`Akun "${deleting.name}" berhasil dihapus.`);
      setDeleting(null);
    } else {
      toast.error(result.message);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setRoleFilter('all');
    setStatusFilter('all');
  };

  return (
    <div>
      <PageHeader
        eyebrow={fixedRole === 'teacher' ? 'Manajemen Guru' : fixedRole === 'student' ? 'Manajemen Siswa' : 'Manajemen Pengguna'}
        title={title}
        description={description}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {fixedRole === 'teacher' ? 'Tambah Guru' : fixedRole === 'student' ? 'Tambah Siswa' : 'Tambah Pengguna'}
          </Button>
        }
      />

      <Card className="mb-5 p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr]">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, email, telepon, atau keterangan..."
            className="w-full"
          />
          {!fixedRole ? (
            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value as 'all' | Role)}
              aria-label="Filter peran"
              className={selectClass}
            >
              <option value="all">Semua peran ({data.users.length})</option>
              <option value="admin">Administrator</option>
              <option value="teacher">Guru</option>
              <option value="student">Siswa</option>
            </select>
          ) : (
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-500">
              Peran: {ROLE_LABEL[fixedRole]}
            </div>
          )}
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as 'all' | UserStatus)}
            aria-label="Filter status akun"
            className={selectClass}
          >
            <option value="all">Semua status ({scopedUsers.length})</option>
            <option value="active">Aktif ({activeCount})</option>
            <option value="inactive">Nonaktif ({inactiveCount})</option>
          </select>
        </div>
      </Card>

      {scopedUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title={
            fixedRole === 'teacher'
              ? 'Belum ada akun guru'
              : fixedRole === 'student'
                ? 'Belum ada akun siswa'
                : 'Belum ada pengguna'
          }
          description="Tambahkan akun pertama melalui tombol di bawah. Akun yang dibuat langsung dapat digunakan untuk masuk ke BINAR LEARNING."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Akun Pertama
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Pengguna tidak ditemukan"
          description="Tidak ada pengguna yang cocok dengan kombinasi filter dan kata kunci pencarian Anda."
          action={
            <Button variant="outline" onClick={resetFilters}>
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
                  <th className="px-5 py-3.5 sm:px-6">Pengguna</th>
                  {!fixedRole ? <th className="px-5 py-3.5">Peran</th> : null}
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Keterangan</th>
                  <th className="px-5 py-3.5">Bergabung</th>
                  <th className="px-5 py-3.5 text-right sm:px-6">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((user) => (
                  <tr key={user.id} className="transition hover:bg-slate-50/60">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name} color={user.avatarColor} size="md" className="ring-0" />
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 font-bold text-navy-900">
                            <span className="truncate">{user.name}</span>
                            {user.id === currentUser.id ? <Badge tone="blue">Anda</Badge> : null}
                          </p>
                          <p className="truncate text-xs text-slate-500">{user.email}</p>
                          {user.phone ? <p className="mt-0.5 text-[11px] text-slate-400">{user.phone}</p> : null}
                        </div>
                      </div>
                    </td>
                    {!fixedRole ? (
                      <td className="px-5 py-4">
                        <Badge tone={ROLE_TONES[user.role]}>{ROLE_LABEL[user.role]}</Badge>
                      </td>
                    ) : null}
                    <td className="px-5 py-4">
                      <Badge tone={user.status === 'active' ? 'green' : 'slate'} dot>
                        {user.status === 'active' ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="max-w-[260px] px-5 py-4">
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {user.bio || <span className="text-slate-400">Belum ada keterangan</span>}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{formatDate(user.joinedAt)}</td>
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          aria-label={`Edit pengguna ${user.name}`}
                          title="Edit pengguna"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(user)}
                          aria-label={`Hapus pengguna ${user.name}`}
                          title="Hapus pengguna"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 sm:px-6">
            Menampilkan {filtered.length} dari {scopedUsers.length} akun · {activeCount} aktif · {inactiveCount} nonaktif
          </div>
        </Card>
      )}

      <UserFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={editing}
        fixedRole={fixedRole}
        defaultRole={fixedRole ?? (roleFilter !== 'all' ? roleFilter : 'student')}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus akun pengguna?"
        description={
          deleting
            ? `Akun "${deleting.name}" (${deleting.email}) akan dihapus permanen. ${
                deleting.role === 'student'
                  ? 'Seluruh pendaftaran kursus, progres materi, dan riwayat nilai kuis siswa tersebut juga akan dihapus. '
                  : deleting.role === 'teacher'
                    ? 'Guru hanya dapat dihapus jika sudah tidak mengampu kursus apa pun. '
                    : 'Administrator terakhir yang aktif tidak dapat dihapus. '
              }Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, hapus akun"
      />
    </div>
  );
}
