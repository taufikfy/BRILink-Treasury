import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Branch } from '../types/database';
import { formatRp, parseRp } from '../utils/format';

function formatZeroableRp(num: number): string {
  return Math.max(0, Math.round(Number(num) || 0)).toLocaleString('id-ID');
}

function OpeningBalanceForm({
  initialSaldoPusat,
  branches,
  onSave,
  onConfirmResetZero,
}: {
  initialSaldoPusat: number;
  branches: Branch[];
  onSave: (saldoPusat: number, branchCashMap: Record<string, number>) => Promise<void>;
  onConfirmResetZero: () => void;
}) {
  const [saldoPusatText, setSaldoPusatText] = useState(() => formatZeroableRp(initialSaldoPusat));
  const [branchInputs, setBranchInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    branches.forEach((b) => {
      map[b.id] = formatZeroableRp(b.cashAwal);
    });
    return map;
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericMap: Record<string, number> = {};
    branches.forEach((b) => {
      numericMap[b.id] = parseRp(branchInputs[b.id] ?? '0');
    });
    setSaving(true);
    try {
      await onSave(parseRp(saldoPusatText), numericMap);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-bri-blue mb-1">
          Saldo Awal Rekening Pusat (Rp)
        </label>
        <input
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={saldoPusatText}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9]/g, '');
            setSaldoPusatText(raw === '' ? '' : formatZeroableRp(parseInt(raw, 10)));
          }}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-extrabold"
        />
      </div>

      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <p className="text-xs font-bold text-slate-700">Uang CASH Awal Per Cabang</p>
        <div className="space-y-2.5">
          {branches.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-3">
              <label className="text-xs font-semibold text-slate-700">{b.name}</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={branchInputs[b.id] ?? '0'}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setBranchInputs((prev) => ({
                    ...prev,
                    [b.id]: raw === '' ? '' : formatZeroableRp(parseInt(raw, 10)),
                  }));
                }}
                className="w-44 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-right"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-bri-navy to-bri-blue hover:opacity-95 disabled:opacity-60 text-white font-bold text-xs shadow-md shadow-bri-blue/20 cursor-pointer"
        >
          {saving ? 'Menyimpan...' : 'Simpan Perubahan Saldo Awal'}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onConfirmResetZero}
          className="w-full py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 font-bold text-xs cursor-pointer"
        >
          Reset Semua Saldo Awal ke Rp 0
        </button>
      </div>
    </form>
  );
}

export function ClosingPage() {
  const {
    state,
    accounting,
    isSupabaseReady,
    updateOpeningBalances,
    openConfirm,
    runClosing,
    resetDemoData,
  } = useAuth();

  const formKey = `${state.saldoAwalPusat}-${state.branches.map((b) => `${b.id}:${b.cashAwal}`).join(',')}`;

  const handleResetAllToZero = () => {
    openConfirm(
      'Reset Semua Saldo Awal ke Rp 0',
      'Saldo Awal Rekening Pusat dan Uang CASH Awal semua cabang akan diatur menjadi Rp 0. Lanjutkan?',
      () => {
        const zeroMap: Record<string, number> = {};
        state.branches.forEach((b) => {
          zeroMap[b.id] = 0;
        });
        void updateOpeningBalances(0, zeroMap);
      }
    );
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-num">
      <div className="treasury-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-slate-100">
          <h3 className="font-extrabold text-sm text-slate-900">Atur Modal / Saldo Awal Harian</h3>
          <p className="text-[11px] text-slate-500">Tetapkan modal dasar rekening pusat &amp; laci cabang</p>
        </div>
        <OpeningBalanceForm
          key={formKey}
          initialSaldoPusat={state.saldoAwalPusat}
          branches={state.branches}
          onSave={updateOpeningBalances}
          onConfirmResetZero={handleResetAllToZero}
        />
      </div>

      <div className="treasury-card rounded-2xl p-5 sm:p-6 space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-900">Tutup Buku Harian (Closing)</h3>
            <p className="text-[11px] text-slate-500">Arsipkan laba/rugi &amp; siapkan saldo hari baru</p>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Fitur ini akan <strong>mengarsipkan rekap laba/rugi hari ini</strong> ke laporan
            Bulanan &amp; Tahunan, menjadikan <strong>Saldo Rekening Pusat Akhir</strong> dan{' '}
            <strong>Uang CASH Akhir</strong> tiap cabang sebagai <strong>Saldo Awal</strong> hari
            operasional berikutnya, lalu membersihkan transaksi harian.
          </p>
          <div className="p-4 rounded-2xl bg-bri-light/60 border border-blue-200 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Saldo Akhir Pusat:</span>
              <strong>{formatRp(accounting.saldoPusat)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total Cash Semua Cabang:</span>
              <strong>{formatRp(accounting.totalCashAll)}</strong>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-blue-200 text-bri-blue">
              <span>Total Saldo Akhir:</span>
              <strong>{formatRp(accounting.totalSaldoAkhir)}</strong>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() =>
              openConfirm(
                'Tutup Buku Harian (Closing)',
                'Saldo Akhir saat ini akan menjadi Saldo Awal besok dan riwayat transaksi hari ini akan dibersihkan. Lanjutkan?',
                () => {
                  void runClosing();
                }
              )
            }
            className="w-full py-3 rounded-xl bg-gradient-to-r from-bri-orange to-[#FF8A3D] hover:opacity-95 text-white font-bold text-xs shadow-md shadow-orange-500/20 cursor-pointer"
          >
            Jalankan Tutup Buku Harian
          </button>
          {!isSupabaseReady && (
            <button
              type="button"
              onClick={() =>
                openConfirm(
                  'Reset Data Demo',
                  'Semua data akan dikembalikan ke data simulasi awal. Lanjutkan?',
                  resetDemoData
                )
              }
              className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold text-xs cursor-pointer"
            >
              Reset ke Data Demo Awal
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
