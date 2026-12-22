import { useState, type FormEvent } from 'react';
import { Archive, RotateCcw, Save, Wallet as WalletIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Branch, TreasuryMode, Wallet } from '../types/database';
import { formatRp, parseRp } from '../utils/format';

function formatZeroableRp(num: number): string {
  return Math.max(0, Math.round(Number(num) || 0)).toLocaleString('id-ID');
}

function OpeningBalanceForm({
  treasuryMode,
  initialSaldoPusat,
  branches,
  wallets,
  onSave,
  onConfirmResetZero,
}: {
  treasuryMode: TreasuryMode;
  initialSaldoPusat: number;
  branches: Branch[];
  wallets: Wallet[];
  onSave: (
    saldoPusat: number,
    branchCashMap: Record<string, number>,
    walletBalancesMap: Record<string, number>,
    branchCashDiLuarMap: Record<string, number>,
    branchModalAwalMap: Record<string, number>
  ) => Promise<void>;
  onConfirmResetZero: () => void;
}) {
  const [saldoPusatText, setSaldoPusatText] = useState(() => formatZeroableRp(initialSaldoPusat));
  const [branchCashInputs, setBranchCashInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    branches.forEach((b) => {
      map[b.id] = formatZeroableRp(b.cashAwal);
    });
    return map;
  });
  const [branchDiLuarInputs, setBranchDiLuarInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    branches.forEach((b) => {
      map[b.id] = formatZeroableRp(b.cashDiLuarAwal);
    });
    return map;
  });
  const [walletInputs, setWalletInputs] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    wallets.forEach((w) => {
      map[w.id] = formatZeroableRp(w.saldoAwal);
    });
    return map;
  });
  const [saving, setSaving] = useState(false);

  const isPerBranch = treasuryMode === 'per_branch';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cashMap: Record<string, number> = {};
    const diLuarMap: Record<string, number> = {};
    const modalMap: Record<string, number> = {};
    const walletMap: Record<string, number> = {};

    wallets.forEach((w) => {
      walletMap[w.id] = parseRp(walletInputs[w.id] ?? '0');
    });

    branches.forEach((b) => {
      const cash = parseRp(branchCashInputs[b.id] ?? '0');
      const diLuar = parseRp(branchDiLuarInputs[b.id] ?? '0');
      const bWalletsTotal = wallets
        .filter((w) => w.branchId === b.id && w.isActive)
        .reduce((s, w) => s + (walletMap[w.id] ?? 0), 0);

      cashMap[b.id] = cash;
      diLuarMap[b.id] = diLuar;
      modalMap[b.id] = cash + diLuar + bWalletsTotal;
    });

    setSaving(true);
    try {
      await onSave(parseRp(saldoPusatText), cashMap, walletMap, diLuarMap, modalMap);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        {!isPerBranch && (
          <div className="p-3.5 rounded-2xl bg-bri-light/50 border border-blue-200/70 space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-bri-blue">
              Saldo Awal Rekening Pusat (Sharing)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={saldoPusatText}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setSaldoPusatText(raw === '' ? '' : formatZeroableRp(parseInt(raw, 10)));
                }}
                className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-300 bg-white text-sm font-extrabold text-right text-slate-900 focus:outline-none focus:border-bri-blue focus:ring-2 focus:ring-bri-blue/15"
              />
            </div>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {isPerBranch
              ? 'Saldo Awal Dompet, Cash Laci & Cash di Luar Per Loket'
              : 'Uang CASH Awal Per Cabang'}
          </p>

          {branches.map((b) => {
            const bWallets = wallets.filter((w) => w.branchId === b.id && w.isActive);
            const sumWallets = bWallets.reduce(
              (s, w) => s + parseRp(walletInputs[w.id] ?? '0'),
              0
            );
            const estModal =
              sumWallets +
              parseRp(branchCashInputs[b.id] ?? '0') +
              parseRp(branchDiLuarInputs[b.id] ?? '0');

            return (
              <div
                key={b.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="text-xs font-extrabold text-slate-900 truncate">{b.name}</span>
                  <span className="text-[11px] font-bold text-bri-blue shrink-0">
                    Modal: {formatRp(estModal)}
                  </span>
                </div>

                {/* Branch Cash Awal */}
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs font-bold text-bri-orange truncate min-w-0">
                    Uang Cash Laci
                  </label>
                  <div className="relative w-40 sm:w-44 shrink-0">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 pointer-events-none">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={branchCashInputs[b.id] ?? '0'}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        setBranchCashInputs((prev) => ({
                          ...prev,
                          [b.id]: raw === '' ? '' : formatZeroableRp(parseInt(raw, 10)),
                        }));
                      }}
                      className="w-full h-10 sm:h-9 pl-8 pr-2.5 rounded-lg border border-orange-300 bg-white text-xs font-extrabold text-right text-slate-900 focus:outline-none focus:border-bri-blue"
                    />
                  </div>
                </div>

                {/* Branch Cash di Luar Awal */}
                {isPerBranch && (
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-xs font-semibold text-amber-700 truncate min-w-0">
                      Cash di Luar
                    </label>
                    <div className="relative w-40 sm:w-44 shrink-0">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 pointer-events-none">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        value={branchDiLuarInputs[b.id] ?? '0'}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/[^0-9]/g, '');
                          setBranchDiLuarInputs((prev) => ({
                            ...prev,
                            [b.id]: raw === '' ? '' : formatZeroableRp(parseInt(raw, 10)),
                          }));
                        }}
                        className="w-full h-10 sm:h-9 pl-8 pr-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-right text-slate-900 focus:outline-none focus:border-bri-blue"
                      />
                    </div>
                  </div>
                )}

                {/* Branch Wallets */}
                {isPerBranch &&
                  bWallets.map((w) => (
                    <div key={w.id} className="flex items-center justify-between gap-3">
                      <label className="text-xs font-semibold text-slate-600 truncate min-w-0">
                        {w.name}
                      </label>
                      <div className="relative w-40 sm:w-44 shrink-0">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 pointer-events-none">
                          Rp
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="0"
                          value={walletInputs[w.id] ?? '0'}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/[^0-9]/g, '');
                            setWalletInputs((prev) => ({
                              ...prev,
                              [w.id]: raw === '' ? '' : formatZeroableRp(parseInt(raw, 10)),
                            }));
                          }}
                          className="w-full h-10 sm:h-9 pl-8 pr-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-right text-slate-900 focus:outline-none focus:border-bri-blue"
                        />
                      </div>
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 disabled:opacity-60 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
        >
          <Save className="w-3.5 h-3.5 text-bri-orange" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Saldo Awal'}</span>
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={onConfirmResetZero}
          className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 font-bold text-xs transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Semua Saldo Awal ke Rp 0</span>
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

  const formKey = `${state.treasuryMode}-${state.saldoAwalPusat}-${state.branches
    .map((b) => `${b.id}:${b.cashAwal}:${b.cashDiLuarAwal}`)
    .join(',')}-${state.wallets.map((w) => `${w.id}:${w.saldoAwal}`).join(',')}`;

  const handleResetAllToZero = () => {
    openConfirm(
      'Reset Semua Saldo Awal ke Rp 0',
      'Seluruh saldo awal dompet, rekening pusat, uang cash, dan cash di luar akan diatur menjadi Rp 0. Lanjutkan?',
      () => {
        const zeroCash: Record<string, number> = {};
        const zeroDiLuar: Record<string, number> = {};
        const zeroModal: Record<string, number> = {};
        const zeroWallets: Record<string, number> = {};
        state.branches.forEach((b) => {
          zeroCash[b.id] = 0;
          zeroDiLuar[b.id] = 0;
          zeroModal[b.id] = 0;
        });
        state.wallets.forEach((w) => {
          zeroWallets[w.id] = 0;
        });
        void updateOpeningBalances(0, zeroCash, zeroWallets, zeroDiLuar, zeroModal);
      }
    );
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 font-num items-start">
      {/* Card 1: Opening Balance */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-start gap-3 pb-3.5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
            <WalletIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
              Atur Modal / Saldo Awal Harian
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              Tetapkan saldo awal dompet digital, laci cash, &amp; cash di luar (otomatis hitung
              Modal Awal)
            </p>
          </div>
        </div>

        <OpeningBalanceForm
          key={formKey}
          treasuryMode={state.treasuryMode}
          initialSaldoPusat={state.saldoAwalPusat}
          branches={state.branches}
          wallets={state.wallets}
          onSave={updateOpeningBalances}
          onConfirmResetZero={handleResetAllToZero}
        />
      </div>

      {/* Card 2: Daily Closing */}
      <div className="treasury-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex items-start gap-3 pb-3.5 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-bri-orange flex items-center justify-center shrink-0">
              <Archive className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-snug">
                Tutup Buku Harian (Closing)
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                Arsipkan laba/rugi &amp; rollover seluruh dompet + cash untuk hari baru
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Fitur ini akan <strong>mengarsipkan rekap laba/rugi hari ini</strong> (BRILink,
            Pulsa/PPOB, dan Fee Sampingan) ke laporan Bulanan &amp; Tahunan, menjadikan seluruh{' '}
            <strong>Saldo Akhir Dompet &amp; Cash</strong> sebagai <strong>Saldo Awal</strong> hari
            operasional berikutnya, lalu membersihkan transaksi harian.
          </p>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">
                {state.treasuryMode === 'per_branch'
                  ? 'Total Saldo Digital Semua Loket'
                  : 'Saldo Akhir Rekening Pusat'}
              </span>
              <strong className="text-slate-900">
                {formatRp(
                  state.treasuryMode === 'per_branch'
                    ? accounting.totalDigitalAll
                    : accounting.saldoPusat
                )}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Total Cash Laci + Di Luar</span>
              <strong className="text-slate-900">
                {formatRp(accounting.totalCashAll + accounting.totalCashDiLuarAll)}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Total Profit Hari Ini</span>
              <strong className="text-emerald-700">{formatRp(accounting.totalProfitAll)}</strong>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 text-bri-blue">
              <span className="font-bold">Total Aset Operasional</span>
              <strong className="text-sm font-extrabold">
                {formatRp(accounting.totalSaldoAkhir)}
              </strong>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() =>
              openConfirm(
                'Tutup Buku Harian (Closing)',
                'Seluruh saldo akhir dompet & cash akan menjadi saldo awal besok dan transaksi hari ini akan diarsipkan. Lanjutkan?',
                () => {
                  void runClosing();
                }
              )
            }
            className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-bri-orange to-[#FF8A3D] hover:opacity-95 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Jalankan Tutup Buku Harian</span>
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
              className="w-full h-10 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold text-xs transition-colors cursor-pointer"
            >
              Reset ke Data Demo Awal
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
