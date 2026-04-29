'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Camera, ChevronLeft, Eye, EyeOff, LogOut, Shield, User } from 'lucide-react';
import { toast } from 'sonner';
import { ownerApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { ownerPremium } from './ownerPremiumTheme';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import QueenLogo from '@/components/ui/queen-logo';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import LegalDocumentModal, { type LegalDocKind } from '@/components/login/LegalDocumentModal';

function passwordStrength(pw: string): number {
  if (pw.length === 0) return 0;
  if (pw.length < 6) return 1;
  let s = 1;
  if (pw.length >= 8) s += 1;
  if (/[A-Z]/.test(pw)) s += 1;
  if (/[0-9]/.test(pw)) s += 1;
  return Math.min(4, s);
}

const STRENGTH_COLORS = ['#EF4444', '#EF4444', '#F59E0B', '#10B981'] as const;
const STRENGTH_LABELS = ['ضعيفة', 'ضعيفة', 'متوسطة', 'قوية'] as const;

function PasswordStrengthBar({ strength }: { strength: number }) {
  if (strength < 1) return null;
  const idx = Math.min(3, Math.max(0, strength - 1));
  const color = STRENGTH_COLORS[idx];
  const label = STRENGTH_LABELS[idx];
  return (
    <div className="mt-2 flex min-h-[44px] items-center gap-2" dir="rtl">
      <div className="flex flex-1 gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-md"
            style={{
              backgroundColor: i < strength ? color : `${color}33`,
            }}
          />
        ))}
      </div>
      <span className="shrink-0 text-xs font-semibold" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="w-full">
      <p className="mb-2 px-1 text-xs font-semibold text-slate-500">{title}</p>
      <div
        className={cn(
          ownerPremium.surface,
          'overflow-hidden rounded-2xl border shadow-sm shadow-slate-900/5',
          ownerPremium.border,
        )}
      >
        {children}
      </div>
    </div>
  );
}

function SettingsDivider() {
  return <div className="h-px bg-slate-200 mr-4 ml-6" />;
}

function SettingsRowSwitch({
  icon,
  iconBgClass,
  iconColorClass,
  label,
  checked,
  onCheckedChange,
}: {
  icon: React.ReactNode;
  iconBgClass: string;
  iconColorClass: string;
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-h-[52px] items-center gap-3 px-4 py-3">
      <div
        className={cn(
          'flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg',
          iconBgClass,
        )}
      >
        <span className={cn(iconColorClass, '[&>svg]:h-[22px] [&>svg]:w-[22px]')}>{icon}</span>
      </div>
      <span className="min-w-0 flex-1 text-right text-[15px] font-semibold text-slate-900">{label}</span>
      <div className="flex min-h-[44px] min-w-[44px] items-center justify-center py-2 pl-2">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={id}
          onClick={() => onCheckedChange(!checked)}
          className={cn(
            'relative h-8 w-[52px] shrink-0 rounded-full transition-colors touch-manipulation',
            ownerPremium.ringFocus,
            checked ? 'bg-indigo-600/35' : 'bg-slate-300/90',
          )}
        >
          <span className="sr-only" id={id}>
            {label}
          </span>
          <span
            className={cn(
              'pointer-events-none absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow transition-all',
              checked ? 'left-1' : 'right-1',
            )}
          />
        </button>
      </div>
    </div>
  );
}

function SettingsRowLink({
  icon,
  iconBgClass,
  iconColorClass,
  label,
  sublabel,
  onClick,
}: {
  icon: React.ReactNode;
  iconBgClass: string;
  iconColorClass: string;
  label: string;
  sublabel?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full min-h-[52px] items-center gap-3 px-4 py-3 text-right transition-colors hover:bg-slate-50/90',
        ownerPremium.ringFocus,
      )}
    >
      <div
        className={cn(
          'flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg',
          iconBgClass,
        )}
      >
        <span className={cn(iconColorClass, '[&>svg]:h-[22px] [&>svg]:w-[22px]')}>{icon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-slate-900">{label}</p>
        {sublabel ? <p className="mt-0.5 text-xs text-slate-500">{sublabel}</p> : null}
      </div>
      <ChevronLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
    </button>
  );
}

function SheetBackdrop({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/40 backdrop-blur-[2px] motion-safe:animate-in motion-safe:fade-in motion-reduce:animate-none motion-reduce:fade-none duration-200"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[90dvh] overflow-y-auto rounded-t-2xl bg-white shadow-2xl motion-safe:animate-in motion-safe:slide-in-from-bottom motion-reduce:animate-none motion-reduce:fade-none duration-300 pb-[env(safe-area-inset-bottom,0px)]"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {children}
      </div>
    </div>
  );
}

function SheetHandle() {
  return (
    <div className="flex justify-center pt-3 pb-2">
      <div className="h-1 w-10 rounded-full bg-slate-200" />
    </div>
  );
}

interface MobileOwnerProfileTabProps {
  onLogout: () => Promise<void>;
}

export default function MobileOwnerProfileTab({ onLogout }: MobileOwnerProfileTabProps) {
  const queryClient = useQueryClient();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [personalOpen, setPersonalOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState<LegalDocKind | null>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['owner-profile'],
    queryFn: () => ownerApi.getMyProfile(),
  });

  return (
    <div dir="rtl" className="flex flex-col pb-6">
      <SettingsGroup title="إعدادات الحساب">
        <SettingsRowLink
          icon={<User />}
          iconBgClass="bg-indigo-600/10"
          iconColorClass="text-indigo-600"
          label="المعلومات الشخصية"
          sublabel="الاسم، رقم الهوية، الجوال"
          onClick={() => setPersonalOpen(true)}
        />
        <SettingsDivider />
        <SettingsRowLink
          icon={<Shield />}
          iconBgClass="bg-cyan-600/10"
          iconColorClass="text-cyan-700"
          label="الأمان والخصوصية"
          sublabel="كلمة المرور، التحقق الثنائي"
          onClick={() => setSecurityOpen(true)}
        />
      </SettingsGroup>

      <div className="h-4" />

      <SettingsGroup title="تفضيلات التطبيق">
        <SettingsRowSwitch
          icon={<Bell />}
          iconBgClass="bg-[#6366F1]/10"
          iconColorClass="text-[#6366F1]"
          label="التنبيهات"
          checked={notificationsEnabled}
          onCheckedChange={setNotificationsEnabled}
        />
      </SettingsGroup>

      <div className="h-6" />

      <button
        type="button"
        onClick={() => setLogoutOpen(true)}
        className={cn(
          'flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white shadow-lg touch-manipulation',
          'bg-gradient-to-br from-[#EF4444] to-[#DC2626] shadow-[0_8px_24px_-4px_rgba(239,68,68,0.35)]',
          ownerPremium.ringFocus,
        )}
      >
        <LogOut className="h-5 w-5" aria-hidden />
        تسجيل الخروج
      </button>

      <div className="mt-10 space-y-1 text-center text-xs text-slate-500">
        <p>الملكية للإستشارات والخدمات القانونية</p>
        <p>قسم إدارة العقود</p>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
        <button
          type="button"
          onClick={() => setLegalOpen('privacy')}
          className={cn('text-xs font-semibold text-indigo-600 underline-offset-2 hover:underline', ownerPremium.ringFocus)}
        >
          سياسة الخصوصية
        </button>
        <button
          type="button"
          onClick={() => setLegalOpen('terms')}
          className={cn('text-xs font-semibold text-indigo-600 underline-offset-2 hover:underline', ownerPremium.ringFocus)}
        >
          شروط الاستخدام
        </button>
      </div>

      <div className="mt-8 flex justify-center">
        <QueenLogo size={30} color="#6d1625" />
      </div>

      {personalOpen ? (
        <PersonalInfoSheet
          profile={profile}
          onClose={() => setPersonalOpen(false)}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ['owner-profile'] });
            queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
          }}
        />
      ) : null}

      {securityOpen ? (
        <SecuritySheet
          onClose={() => setSecurityOpen(false)}
          onLogout={onLogout}
        />
      ) : null}

      {legalOpen ? (
        <LegalDocumentModal open document={legalOpen} onClose={() => setLegalOpen(null)} />
      ) : null}

      <ConfirmationDialog
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={() => {
          void onLogout();
        }}
        title="تسجيل الخروج"
        description="هل أنت متأكد من رغبتك في تسجيل الخروج؟"
        cancelText="إلغاء"
        confirmText="تسجيل الخروج"
        variant="destructive"
      />
    </div>
  );
}

function PersonalInfoSheet({
  profile,
  onClose,
  onSaved,
}: {
  profile: Record<string, unknown> | undefined;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setName(typeof profile?.name === 'string' ? profile.name : '');
    setFile(null);
  }, [profile, profile?.name]);

  const pictureRaw = profile?.profile_picture;
  const pictureUrl =
    typeof pictureRaw === 'string' && pictureRaw.length > 0 ? pictureRaw : undefined;
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (file) {
      const u = URL.createObjectURL(file);
      setPreview(u);
      return () => {
        URL.revokeObjectURL(u);
      };
    }
    setPreview(null);
    return undefined;
  }, [file]);

  const displayImage = preview ?? pictureUrl;

  const mutation = useMutation({
    mutationFn: (fd: FormData) => ownerApi.updateMyProfile(fd),
    onSuccess: () => {
      toast.success('تم تحديث الملف الشخصي');
      onSaved();
      onClose();
    },
    onError: () => {
      toast.error('فشل في تحديث الملف الشخصي');
    },
  });

  const save = () => {
    if (!name.trim()) {
      toast.error('الرجاء إدخال الاسم');
      return;
    }
    const fd = new FormData();
    fd.append('name', name.trim());
    if (file) fd.append('profile_picture', file);
    mutation.mutate(fd);
  };

  const pickFile = () => fileInputRef.current?.click();

  return (
    <SheetBackdrop onClose={onClose}>
      <SheetHandle />
      <div className="px-5 pb-8 pt-2">
        <h2 className="text-center text-xl font-bold text-slate-900">المعلومات الشخصية</h2>
        <div className="mt-6 flex flex-col items-center gap-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFile(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={pickFile}
            className={cn('relative touch-manipulation rounded-full', ownerPremium.ringFocus)}
            aria-label="تغيير صورة الملف"
          >
            <div
              className={cn(
                'flex h-[90px] w-[90px] items-center justify-center overflow-hidden rounded-full shadow-md',
                !displayImage && 'bg-gradient-to-br from-indigo-600 to-indigo-400',
              )}
              style={
                displayImage
                  ? {
                      backgroundImage: `url(${displayImage})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : undefined
              }
            >
              {!displayImage ? <User className="h-10 w-10 text-white" /> : null}
            </div>
            <span className="absolute bottom-0 left-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow">
              <Camera className="h-3.5 w-3.5" aria-hidden />
            </span>
          </button>

          <Input
            labelAr="الاسم"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-right"
            autoComplete="name"
          />

          <Button
            type="button"
            className="h-12 w-full bg-indigo-600 hover:bg-indigo-700"
            onClick={save}
            disabled={mutation.isPending}
            loading={mutation.isPending}
          >
            حفظ التغييرات
          </Button>
        </div>
      </div>
    </SheetBackdrop>
  );
}

function SecuritySheet({
  onClose,
  onLogout,
}: {
  onClose: () => void;
  onLogout: () => Promise<void>;
}) {
  const [current, setCurrent] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConf, setShowConf] = useState(false);

  const toastAr = useCallback((msg: string, err = false) => {
    if (err) toast.error(msg);
    else toast.success(msg);
  }, []);

  const mutation = useMutation({
    mutationFn: ({ cur, nw }: { cur: string; nw: string }) => ownerApi.changeMyPassword(cur, nw),
    onSuccess: async () => {
      toastAr('تم تغيير كلمة المرور بنجاح');
      onClose();
      await new Promise((r) => setTimeout(r, 600));
      await onLogout();
    },
    onError: () => {
      toastAr('فشل في تغيير كلمة المرور', true);
    },
  });

  const submit = () => {
    if (!current || !nextPw || !confirmPw) {
      toastAr('الرجاء ملء جميع الحقول', true);
      return;
    }
    if (nextPw !== confirmPw) {
      toastAr('كلمات المرور غير متطابقة', true);
      return;
    }
    if (nextPw.length < 6) {
      toastAr('كلمة المرور يجب أن تكون 6 أحرف على الأقل', true);
      return;
    }
    mutation.mutate({ cur: current, nw: nextPw });
  };

  const strength = passwordStrength(nextPw);
  const pwdInputClass =
    'flex h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-3 pl-12 text-sm font-medium text-gray-900 shadow-sm text-right placeholder:text-gray-500 transition-all hover:border-gray-400 focus-visible:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20';

  return (
    <SheetBackdrop onClose={onClose}>
      <SheetHandle />
      <div className="max-h-[min(560px,70dvh)] overflow-y-auto px-5 pb-8 pt-2">
        <h2 className="text-center text-xl font-bold text-slate-900">الأمان والخصوصية</h2>
        <div className="mt-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900" htmlFor="owner-cur-pw">
              كلمة المرور الحالية
            </label>
            <div className="relative">
              <input
                id="owner-cur-pw"
                type={showCur ? 'text' : 'password'}
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                autoComplete="current-password"
                className={pwdInputClass}
              />
              <button
                type="button"
                onClick={() => setShowCur(!showCur)}
                className={cn(
                  'absolute left-1 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100',
                  ownerPremium.ringFocus,
                )}
                aria-label={showCur ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showCur ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900" htmlFor="owner-new-pw">
              كلمة المرور الجديدة
            </label>
            <div className="relative">
              <input
                id="owner-new-pw"
                type={showNew ? 'text' : 'password'}
                value={nextPw}
                onChange={(e) => setNextPw(e.target.value)}
                autoComplete="new-password"
                className={pwdInputClass}
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className={cn(
                  'absolute left-1 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100',
                  ownerPremium.ringFocus,
                )}
                aria-label={showNew ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showNew ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {nextPw.length > 0 ? <PasswordStrengthBar strength={strength} /> : null}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900" htmlFor="owner-conf-pw">
              تأكيد كلمة المرور
            </label>
            <div className="relative">
              <input
                id="owner-conf-pw"
                type={showConf ? 'text' : 'password'}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                autoComplete="new-password"
                className={pwdInputClass}
              />
              <button
                type="button"
                onClick={() => setShowConf(!showConf)}
                className={cn(
                  'absolute left-1 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100',
                  ownerPremium.ringFocus,
                )}
                aria-label={showConf ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showConf ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <Button
            type="button"
            className="mt-4 h-12 w-full bg-indigo-600 hover:bg-indigo-700"
            onClick={submit}
            disabled={mutation.isPending}
            loading={mutation.isPending}
          >
            تغيير كلمة المرور
          </Button>
        </div>
      </div>
    </SheetBackdrop>
  );
}
