import { useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { BranchSummary } from '../../types/database';
import { formatRp, parseRp } from '../../utils/format';

const DENOMINATIONS = [
  { key: '100000', label: 'Rp 100.000', value: 100000 },
  { key: '50000', label: 'Rp 50.000', value: 50000 },
  { key: '20000', label: 'Rp 20.000', value: 20000 },
  { key: '10000', label: 'Rp 10.000', value: 10000 },
  { key: '5000', label: 'Rp 5.000', value: 5000 },
  { key: '2000', label: 'Rp 2.000', value: 2000 },
  { key: '1000', label: 'Rp 1.000', value: 1000 },
] as const;

type CounterTab = 'shift_report' | 'bills';

interface CashDrawerCounterProps {
  branches: BranchSummary[];
  lockedBranchId?: string | null;
}

export function CashDrawerCounter({ branches, lockedBranchId }: CashDrawerCounterProps) {
  const { currentUser, state, showToast } = useAuth();
  const [activeTab, setActiveTab] = useState<CounterTab>('shift_report');
  const [selectedBranchId, setSelectedBranchId] = useState(
    lockedBranchId ?? branches[0]?.id ?? ''
  );

  // Tab 2: Physical Bills state
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [coinsText, setCoinsText] = useState('');

  // Tab 1: Shift Report overrides (empty string = automatically use live system value)
  const [walletOverrides, setWalletOverrides] = useState<Record<string, string>>({});
  const [cashOverride, setCashOverride] = useState<string>('');
  const [cashDiLuarOverride, setCashDiLuarOverride] = useState<string>('');
  const [extraMinusBankText, setExtraMinusBankText] = useState<string>('');
  const [modalAwalOverride, setModalAwalOverride] = useState<string>('');

  const activeBranch =
    branches.find((b) => b.id === (lockedBranchId ?? selectedBranchId)) ?? branches[0];

  const notesTotal = DENOMINATIONS.reduce((sum, d) => {
    const qty = parseInt(counts[d.key] || '0', 10) || 0;
    return sum + qty * d.value;
  }, 0);

  const coinsValue = parseRp(coinsText);
  const physicalTotal = notesTotal + coinsValue;
  const systemCash = activeBranch?.cashAkhir ?? 0;
  const billDiff = physicalTotal - systemCash;
  const hasBillInput = physicalTotal > 0;

  // Shift Report Calculations (persis KALKULATOR LAPORAN client — tanpa bug rumus!)
  const walletItems = (activeBranch?.wallets ?? []).map((w) => {
    const override = walletOverrides[w.id];
    const effective = override !== undefined && override !== '' ? parseRp(override) : w.saldoAkhir;
    return { ...w, effective };
  });

  const effectiveCash =
    cashOverride !== '' ? parseRp(cashOverride) : hasBillInput ? physicalTotal : systemCash;
  const effectiveCashDiLuar =
    cashDiLuarOverride !== ''
      ? parseRp(cashDiLuarOverride)
      : (activeBranch?.cashDiLuarAkhir ?? 0);

  const totalWalletsEffective = walletItems.reduce((s, w) => s + w.effective, 0);
  const totalSebelumFee = totalWalletsEffective + effectiveCash + effectiveCashDiLuar;

  const feeAdminHariIni = (activeBranch?.profitBrilink ?? 0) + (activeBranch?.profitPulsa ?? 0);
  const feeSampinganTotal = activeBranch?.profitSampingan ?? 0;
  const extraMinusBank = parseRp(extraMinusBankText);
  const totalPengurangFee = feeAdminHariIni + feeSampinganTotal + extraMinusBank;

  const modalAkhir = totalSebelumFee - totalPengurangFee;
  const modalAwalRef =
    modalAwalOverride !== ''
      ? parseRp(modalAwalOverride)
      : (activeBranch?.modalAwal ?? 0) > 0
        ? (activeBranch?.modalAwal ?? 0)
        : (activeBranch?.cashAwal ?? 0) +
          (activeBranch?.cashDiLuarAwal ?? 0) +
          (activeBranch?.wallets ?? []).reduce((s, w) => s + w.saldoAwal, 0);
  const modalDiff = modalAkhir - modalAwalRef;

  const handleReset = () => {
    if (activeTab === 'bills') {
      setCounts({});
      setCoinsText('');
    } else {
      setWalletOverrides({});
      setCashOverride('');
      setCashDiLuarOverride('');
      setExtraMinusBankText('');
      setModalAwalOverride('');
    }
  };

  const handleCopyBillsSummary = async () => {
    if (!activeBranch) return;
    const statusText =
      billDiff === 0
        ? 'COCOK (Rp 0)'
        : billDiff > 0
          ? `LEBIH +${formatRp(billDiff)}`
          : `SELISIH KURANG ${formatRp(billDiff)}`;

    const denomLines = DENOMINATIONS.map((d) => {
      const qty = parseInt(counts[d.key] || '0', 10) || 0;
      return qty > 0 ? `- ${d.label} x ${qty} = ${formatRp(qty * d.value)}` : null;
    }).filter(Boolean);

    if (coinsValue > 0) {
      denomLines.push(`- Koin / Receh = ${formatRp(coinsValue)}`);
    }

    const report = [
      `*CEK FISIK LACI — Trezva*`,
      `Tanggal: ${state.tanggalOperasional}`,
      `Loket: ${activeBranch.name}`,
      `Petugas: ${currentUser?.name ?? '-'}`,
      `---------------------------`,
      ...denomLines,
      `---------------------------`,
      `Total Fisik Laci: ${formatRp(physicalTotal)}`,
      `Catatan Sistem: ${formatRp(systemCash)}`,
      `Status: *${statusText}*`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
      showToast('Ringkasan cek laci disalin — siap tempel ke WhatsApp!', 'success');
    } catch {
      showToast('Gagal menyalin otomatis. Browser membatasi akses clipboard.', 'error');
    }
  };

  const handleCopyShiftReport = async () => {
    if (!activeBranch) return;
    const statusText =
      modalDiff === 0
        ? 'MODAL COCOK 100% (Rp 0)'
        : modalDiff > 0
          ? `LEBIH +${formatRp(modalDiff)}`
          : `SELISIH KURANG ${formatRp(modalDiff)}`;

    const walletLines = walletItems.map((w, i) => `${i + 1}. ${w.name}: ${formatRp(w.effective)}`);
    const sideEntries = Object.entries(activeBranch.sideFeeBreakdown).filter(([, v]) => v > 0);
    const sideLines =
      sideEntries.length > 0
        ? sideEntries.map(([k, v]) => `- Fee ${k}: ${formatRp(v)}`)
        : ['- Fee Sampingan: Rp 0'];

    const report = [
      `*KALKULATOR LAPORAN SHIFT — ${activeBranch.name.toUpperCase()}*`,
      `Tanggal: ${state.tanggalOperasional}`,
      `Petugas: ${currentUser?.name ?? '-'}`,
      `---------------------------`,
      ...walletLines,
      `${walletItems.length + 1}. UANG CASH: ${formatRp(effectiveCash)}`,
      `${walletItems.length + 2}. SALDO / CASH DI LUAR: ${formatRp(effectiveCashDiLuar)}`,
      `---------------------------`,
      `TOTAL SEBELUM FEE: ${formatRp(totalSebelumFee)}`,
      `- Fee Admin / Jasa Hari Ini: ${formatRp(feeAdminHariIni)}`,
      ...sideLines,
      ...(extraMinusBank > 0 ? [`- Minus Bank Tambahan: ${formatRp(extraMinusBank)}`] : []),
      `---------------------------`,
      `*JUMLAH AKHIR / MODAL: ${formatRp(modalAkhir)}*`,
      `MODAL AWAL / KEMARIN: ${formatRp(modalAwalRef)}`,
      `Status: *${statusText}*`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
      showToast('Laporan Shift disalin — siap kirim ke WhatsApp Owner!', 'success');
    } catch {
      showToast('Gagal menyalin otomatis. Browser membatasi akses clipboard.', 'error');
    }
  };

  if (!activeBranch) return null;

  return (
    <div className="treasury-card rounded-2xl p-4 sm:p-5 space-y-4 no-print">
      {/* Header */}
      <div className="space-y-2.5 pb-3 border-b border-slate-100">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-bri-light text-bri-blue flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[13px] sm:text-sm text-slate-900 leading-tight truncate">
                Kalkulator Laporan &amp; Fisik Laci
              </h3>
              <p className="text-[11px] text-slate-500 leading-tight truncate mt-0.5">
                Cek selisih modal &amp; hitung lembar uang
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!lockedBranchId && branches.length > 1 && (
              <select
                value={activeBranch.id}
                onChange={(e) => {
                  setSelectedBranchId(e.target.value);
                  setWalletOverrides({});
                  setCashOverride('');
                  setCashDiLuarOverride('');
                  setModalAwalOverride('');
                }}
                className="hidden sm:block px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={handleReset}
              title="Reset input"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-600 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Mobile Branch Selector */}
        {!lockedBranchId && branches.length > 1 && (
          <select
            value={activeBranch.id}
            onChange={(e) => {
              setSelectedBranchId(e.target.value);
              setWalletOverrides({});
              setCashOverride('');
              setCashDiLuarOverride('');
              setModalAwalOverride('');
            }}
            className="sm:hidden w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 text-slate-700"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                Loket: {b.name}
              </option>
            ))}
          </select>
        )}

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab('shift_report')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'shift_report'
                ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck
              className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'shift_report' ? 'text-bri-orange' : 'text-slate-400'}`}
            />
            <span className="truncate">Laporan Shift (Modal)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bills')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'bills'
                ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Banknote
              className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'bills' ? 'text-bri-orange' : 'text-slate-400'}`}
            />
            <span className="truncate">Hitung Lembar Cash</span>
          </button>
        </div>
      </div>

      {activeTab === 'shift_report' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-num">
          {/* Left 2 Columns: 7 Asset Buckets (auto-filled from system, editable for physical audit) */}
          <div className="lg:col-span-2 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Cek Saldo Aktual Tiap Kantong (Otomatis dari Sistem, Bisa Diedit)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {walletItems.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{w.name}</p>
                    <p className="text-[10px] text-slate-400">Sistem: {formatRp(w.saldoAkhir)}</p>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder={Math.round(w.saldoAkhir).toLocaleString('id-ID')}
                    value={walletOverrides[w.id] ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/[^0-9]/g, '');
                      setWalletOverrides((prev) => ({
                        ...prev,
                        [w.id]: raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID'),
                      }));
                    }}
                    className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-extrabold text-right shrink-0"
                  />
                </div>
              ))}

              {/* Uang Cash */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-orange-50/60 border border-orange-200/80">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-bri-orange">Uang Cash Laci</p>
                  <p className="text-[10px] text-slate-500">
                    {hasBillInput
                      ? `Hitung lembar: ${formatRp(physicalTotal)}`
                      : `Sistem: ${formatRp(systemCash)}`}
                  </p>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder={Math.round(hasBillInput ? physicalTotal : systemCash).toLocaleString(
                    'id-ID'
                  )}
                  value={cashOverride}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setCashOverride(raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID'));
                  }}
                  className="w-32 px-2.5 py-1.5 rounded-lg border border-orange-300 bg-white text-xs font-extrabold text-right shrink-0"
                />
              </div>

              {/* Saldo / Cash di Luar */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50/50 border border-amber-200/80">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-amber-800">Saldo / Cash di Luar</p>
                  <p className="text-[10px] text-slate-500">
                    Sistem: {formatRp(activeBranch.cashDiLuarAkhir)}
                  </p>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder={Math.round(activeBranch.cashDiLuarAkhir).toLocaleString('id-ID')}
                  value={cashDiLuarOverride}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setCashDiLuarOverride(
                      raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID')
                    );
                  }}
                  className="w-32 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-extrabold text-right shrink-0"
                />
              </div>

              {/* Optional extra Minus Bank adjustment */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-700">Minus Bank Tambahan</p>
                  <p className="text-[10px] text-slate-400">Opsional jika belum dicatat</p>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={extraMinusBankText}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setExtraMinusBankText(
                      raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID')
                    );
                  }}
                  className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-extrabold text-right shrink-0"
                />
              </div>

              {/* Modal Awal Kemarin (editable reference) */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-bri-light/60 border border-blue-200/80">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-bri-blue">Modal Awal / Kemarin</p>
                  <p className="text-[10px] text-slate-500">Patokan Modal Akhir = Modal Awal</p>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder={Math.round(modalAwalRef).toLocaleString('id-ID')}
                  value={modalAwalOverride}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setModalAwalOverride(
                      raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID')
                    );
                  }}
                  className="w-32 px-2.5 py-1.5 rounded-lg border border-blue-300 bg-white text-xs font-extrabold text-right shrink-0"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Shift Report Summary & Reconciliation Verdict */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 truncate min-w-0">Total Sebelum Fee</span>
                <strong className="text-slate-900 font-money font-bold whitespace-nowrap shrink-0">
                  {formatRp(totalSebelumFee)}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2 text-emerald-700">
                <span className="truncate min-w-0">− Fee Admin / Jasa</span>
                <strong className="font-money font-bold whitespace-nowrap shrink-0">
                  {formatRp(feeAdminHariIni)}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2 text-[#9A7414]">
                <span className="truncate min-w-0">− Fee Sampingan</span>
                <strong className="font-money font-bold whitespace-nowrap shrink-0">
                  {formatRp(feeSampinganTotal)}
                </strong>
              </div>
              {extraMinusBank > 0 && (
                <div className="flex items-center justify-between gap-2 text-red-600">
                  <span className="truncate min-w-0">− Minus Bank Tambahan</span>
                  <strong className="font-money font-bold whitespace-nowrap shrink-0">
                    {formatRp(extraMinusBank)}
                  </strong>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-[13px]">
                <span className="font-bold text-slate-700 truncate min-w-0">Modal Akhir</span>
                <strong className="font-money font-bold text-bri-blue whitespace-nowrap shrink-0">
                  {formatRp(modalAkhir)}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 truncate min-w-0">Modal Awal Kemarin</span>
                <strong className="text-slate-800 font-money font-bold whitespace-nowrap shrink-0">
                  {formatRp(modalAwalRef)}
                </strong>
              </div>

              <div
                className={`mt-2 p-3 rounded-xl border flex items-start gap-2 ${
                  modalDiff === 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : modalDiff > 0
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {modalDiff === 0 ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-extrabold text-xs">
                    {modalDiff === 0
                      ? 'MODAL COCOK 100% (Rp 0)'
                      : modalDiff > 0
                        ? `Lebih +${formatRp(modalDiff)}`
                        : `Selisih Kurang ${formatRp(Math.abs(modalDiff))}`}
                  </p>
                  <p className="text-[10px] opacity-80 mt-0.5">
                    {modalDiff === 0
                      ? 'Modal Akhir sama persis dengan Modal Awal. Siap tutup shift!'
                      : 'Cek ulang saldo dompet, cash di luar, atau transaksi yang belum tercatat.'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyShiftReport()}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 text-white text-xs font-bold transition-all cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-bri-orange" />
              <span>Salin Laporan Shift (WA)</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-num">
          {/* Denomination Inputs */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DENOMINATIONS.map((d) => {
              const qty = parseInt(counts[d.key] || '0', 10) || 0;
              return (
                <div
                  key={d.key}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800">{d.label}</p>
                    <p className="text-[10px] text-slate-500">{formatRp(qty * d.value)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="0"
                      value={counts[d.key] ?? ''}
                      onChange={(e) =>
                        setCounts((prev) => ({
                          ...prev,
                          [d.key]: e.target.value.replace(/[^0-9]/g, ''),
                        }))
                      }
                      className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-extrabold text-right"
                    />
                    <span className="text-[10px] text-slate-400 font-semibold">lbr</span>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div>
                <p className="text-xs font-bold text-slate-800">Koin / Receh</p>
                <p className="text-[10px] text-slate-500">Total nominal (Rp)</p>
              </div>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={coinsText}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setCoinsText(raw === '' ? '' : parseInt(raw, 10).toLocaleString('id-ID'));
                }}
                className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-extrabold text-right"
              />
            </div>
          </div>

          {/* Reconciliation Result Panel */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-4">
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 truncate min-w-0">Loket</span>
                <strong className="text-slate-800 truncate">{activeBranch.name}</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 truncate min-w-0">Catatan Sistem</span>
                <strong className="text-bri-blue font-money font-bold whitespace-nowrap shrink-0">
                  {formatRp(systemCash)}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 truncate min-w-0">Total Fisik Laci</span>
                <strong className="text-slate-900 font-money font-bold whitespace-nowrap shrink-0">
                  {formatRp(physicalTotal)}
                </strong>
              </div>

              <div
                className={`mt-2 p-3 rounded-xl border flex items-start gap-2 ${
                  !hasBillInput
                    ? 'bg-white border-slate-200 text-slate-500'
                    : billDiff === 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : billDiff > 0
                        ? 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {billDiff === 0 && hasBillInput ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-extrabold text-xs">
                    {!hasBillInput
                      ? 'Masukkan lembar uang fisik'
                      : billDiff === 0
                        ? 'Laci COCOK 100%!'
                        : billDiff > 0
                          ? `Lebih ${formatRp(billDiff)}`
                          : `Selisih Kurang ${formatRp(Math.abs(billDiff))}`}
                  </p>
                  <p className="text-[10px] opacity-80 mt-0.5">
                    {!hasBillInput
                      ? 'Hasil hitung lembar otomatis terbaca di tab Laporan Shift.'
                      : billDiff === 0
                        ? 'Siap serah terima shift atau tutup buku.'
                        : 'Cek ulang transaksi atau mutasi kas hari ini.'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!hasBillInput}
              onClick={() => void handleCopyBillsSummary()}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-bri-blue hover:bg-bri-dark disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Cek Lembar (WA)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
