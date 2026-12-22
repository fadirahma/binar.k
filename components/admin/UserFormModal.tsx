'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import {
  errorTextClass,
  helperClass,
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from '@/components/shared/FormControls';
import { Modal } from '@/components/shared/Modal';
import { useToast } from '@/components/shared/Toast';
import { useLMS } from '@/context/LMSContext';
import type { Role, User, UserStatus } from '@/lib/types';

export function UserFormModal({
  open,
  onClose,
  user,
  fixedRole,
  defaultRole,
}: {
  open: boolean;
  onClose: () => void;
  user?: User | null;
  fixedRole?: Role;
  defaultRole?: Role;
}) {
  const { currentUser, addUser, updateUser } = useLMS();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>('student');
  const [status, setStatus] = useState<UserStatus>('active');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setPassword('');
    setShowPassword(false);
    setRole(user?.role ?? fixedRole ?? defaultRole ?? 'student');
    setStatus(user?.status ?? 'active');
    setPhone(user?.phone ?? '');
    setBio(user?.bio ?? '');
    setError('');
  }, [open, user, fixedRole, defaultRole]);

  const isSelf = Boolean(user && currentUser && user.id === currentUser.id);
  const roleLocked = Boolean(fixedRole) || isSelf;
  const roleOptions: Role[] = fixedRole ? [fixedRole] : ['admin', 'teacher', 'student'];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Format email tidak valid. Contoh: nama@binar.com.');
      return;
    }
    if (!user && password.length < 6) {
      setError('Kata sandi wajib diisi dan minimal 6 karakter.');
      return;
    }
    if (user && password.length > 0 && password.length < 6) {
      setError('Kata sandi baru minimal 6 karakter, atau kosongkan bila tidak ingin mengubahnya.');
      return;
    }

    const payload = {
      name: cleanName,
      email: cleanEmail,
      password: password.length > 0 ? password : undefined,
      role: roleLocked ? (user?.role ?? fixedRole ?? role) : role,
      status,
      phone: phone.trim(),
      bio: bio.trim(),
    };
    const result = user ? updateUser(user.id, payload) : addUser(payload);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success(user ? 'Data pengguna berhasil diperbarui.' : 'Pengguna baru berhasil ditambahkan.');
    onClose();
  };

  const isTeacher = role === 'teacher';
  const isStudent = role === 'student';
  const bioLabel = isTeacher ? 'Keahlian / bidang ajar' : isStudent ? 'Keterangan siswa' : 'Keterangan';
  const bioPlaceholder = isTeacher
    ? 'Contoh: S.Kom. · Pengajar Jaringan Komputer'
    : isStudent
      ? 'Contoh: Peserta Kursus · Angkatan 2026'
      : 'Contoh: Staf administrasi LKP Binar';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={user ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
      description={
        user
          ? 'Perbarui data akun. Kosongkan kata sandi bila tidak ingin menggantinya.'
          : 'Buat akun baru. Pengguna dapat langsung masuk menggunakan email dan kata sandi yang Anda tentukan.'
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="user-form">
            {user ? 'Simpan Perubahan' : 'Tambah Pengguna'}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-name" className={labelClass}>
              Nama lengkap
            </label>
            <input
              id="user-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Rani Puspita"
              className={inputClass}
              maxLength={80}
            />
          </div>
          <div>
            <label htmlFor="user-email" className={labelClass}>
              Alamat email
            </label>
            <input
              id="user-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@binar.com"
              className={inputClass}
              autoComplete="off"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-password" className={labelClass}>
              {user ? 'Kata sandi baru (opsional)' : 'Kata sandi'}
            </label>
            <div className="relative">
              <input
                id="user-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={user ? 'Kosongkan jika tidak diubah' : 'Minimal 6 karakter'}
                className={`${inputClass} pr-11`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className={helperClass}>
              {user ? 'Biarkan kosong agar kata sandi lama tetap berlaku.' : 'Minimal 6 karakter. Sampaikan kata sandi ini kepada pemilik akun.'}
            </p>
          </div>
          <div>
            <label htmlFor="user-role" className={labelClass}>
              Peran pengguna
            </label>
            <select
              id="user-role"
              value={roleLocked ? (user?.role ?? fixedRole ?? role) : role}
              onChange={(event) => setRole(event.target.value as Role)}
              disabled={roleLocked}
              className={selectClass}
            >
              {roleOptions.map((option) => (
                <option key={option} value={option}>
                  {option === 'admin' ? 'Administrator' : option === 'teacher' ? 'Guru' : 'Siswa'}
                </option>
              ))}
            </select>
            <p className={helperClass}>
              {isSelf
                ? 'Anda tidak dapat mengubah peran akun sendiri.'
                : fixedRole
                  ? 'Peran dikunci sesuai halaman manajemen ini.'
                  : 'Peran menentukan dashboard yang dapat diakses.'}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-status" className={labelClass}>
              Status akun
            </label>
            <select
              id="user-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as UserStatus)}
              disabled={isSelf}
              className={selectClass}
            >
              <option value="active">Aktif — dapat masuk ke sistem</option>
              <option value="inactive">Nonaktif — tidak dapat masuk</option>
            </select>
            {isSelf ? <p className={helperClass}>Anda tidak dapat menonaktifkan akun sendiri.</p> : null}
          </div>
          <div>
            <label htmlFor="user-phone" className={labelClass}>
              Nomor telepon
            </label>
            <input
              id="user-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className={inputClass}
              maxLength={24}
            />
          </div>
        </div>

        <div>
          <label htmlFor="user-bio" className={labelClass}>
            {bioLabel}
          </label>
          <textarea
            id="user-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            rows={2}
            placeholder={bioPlaceholder}
            className={textareaClass}
            maxLength={160}
          />
        </div>

        {error ? <p className={errorTextClass}>{error}</p> : null}
      </form>
    </Modal>
  );
}
