import { useState, type FormEvent } from 'react';
import { Printer, ShoppingBag, Smartphone } from 'lucide-react';
import { FormPulsa } from '../components/transactions/FormPulsa';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_SIDE_FEE_OPTIONS } from '../utils/feePresets';
import { formatInputRp, formatRp, getBranchName, getWalletName, parseRp, printThermalReceipt } from '../utils/format';

type PulsaPageTab = 'pulsa' | 'sampingan';

export function PulsaPage() {
  const { state, currentUser, isOwner, openConfirm, deleteTransaction, addSideIncomeTx, showToast } =
    useAuth();
  const [activeTab, setActiveTab] = useState<PulsaPageTab>('pulsa');

  // Side Income form state (Warung / Parfum / Lampu / Titipan)
  const [sideBranchId, setSideBranchId] = useState(state.branches[0]?.id ?? '');
  const [sideJenis, setSideJenis] = useState<string>('Warung');
  const [sideFeeText, setSideFeeText] = useState('');
  const [sideKet, setSideKet] = useState('');

  const effectiveSideBranchId = !isOwner
    ? (currentUser?.branchId ?? '')
    : state.branches.some((b) => b.id === sideBranchId)
      ? sideBranchId
      : (state.branches[0]?.id ?? '');

  const activeBranchObj = state.branches.find((b) => b.id === effectiveSideBranchId);
  const sideTypes =
    activeBranchObj && activeBranchObj.sideFeeTypes.length > 0
      ? activeBranchObj.sideFeeTypes
      : [...DEFAULT_SIDE_FEE_OPTIONS];
  const effectiveSideJenis = sideTypes.includes(sideJenis) ? sideJenis : sideTypes[0];

  const pulsaList = state.transactions.filter((tx) => {
    if (tx.kategori !== 'pulsa') return false;
    if (!isOwner && tx.branchId !== currentUser?.branchId) return false;
    return true;
  });

  const sideList = state.transactions.filter((tx) => {
    if (tx.kategori !== 'sampingan') return false;
    if (!isOwner && tx.branchId !== currentUser?.branchId) return false;
    return true;
  });

  const handleSideSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const feeAmount = parseRp(sideFeeText);
    if (feeAmount <= 0) {
      showToast('Nominal fee sampingan harus lebih dari 0.', 'error');
      return;
    }
    await addSideIncomeTx({
      branchId: effectiveSideBranchId,
      jenis: effectiveSideJenis,
      feeAmount,
      keterangan: sideKet.trim(),
    });
    setSideFeeText('');
    setSideKet('');
  };

  return (
    <section className="space-y-4 sm:space-y-5">
      {/* Clean 2-Tab Switcher: Pulsa/PPOB vs Sampingan (Warung/Parfum/Lampu) */}
      <div className="treasury-card p-1 rounded-2xl grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('pulsa')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'pulsa'
              ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Smartphone
            className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'pulsa' ? 'text-bri-orange' : 'text-slate-400'}`}
          />
          <span className="truncate">Pulsa &amp; PPOB ({pulsaList.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sampingan')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'sampingan'
              ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ShoppingBag
            className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'sampingan' ? 'text-bri-orange' : 'text-slate-400'}`}
          />
          <span className="truncate">Warung / Parfum / Lampu ({sideList.length})</span>
        </button>
      </div>

      {activeTab === 'pulsa' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <FormPulsa />

          <div className="lg:col-span-2 treasury-card rounded-2xl overflow-hidden h-fit">
            <div className="px-4 py-3.5 sm:px-5 border-b border-slate-100 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-slate-900 leading-tight truncate">
                  Riwayat Pulsa / Data / PPOB
                </h3>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">Penjualan hari ini</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-orange-50 text-bri-orange border border-orange-200/80 text-[11px] font-extrabold font-num">
                {pulsaList.length} Trx
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="treasury-table font-num">
                <thead className="bg-slate-50/90 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200/70">
                  <tr>
                    <th className="px-2.5 sm:px-3 py-2.5">Waktu / Loket</th>
                    <th className="px-2.5 sm:px-3 py-2.5">Produk &amp; Dompet</th>
                    <th className="px-2.5 sm:px-3 py-2.5 text-right">Modal</th>
                    <th className="px-2.5 sm:px-3 py-2.5 text-right">Jual</th>
                    <th className="px-2.5 sm:px-3 py-2.5 text-right">Laba</th>
                    <th className="px-2.5 sm:px-3 py-2.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pulsaList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        Belum ada transaksi Pulsa / Data / PPOB.
                      </td>
                    </tr>
                  ) : (
                    pulsaList.map((tx) => {
                      const laba = (tx.jual ?? 0) - (tx.modal ?? 0);
                      const branchName = getBranchName(state.branches, tx.branchId);
                      const walletLabel = tx.walletId ? getWalletName(state.wallets, tx.walletId) : null;
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50">
                          <td className="px-2.5 sm:px-3 py-2.5">
                            <p className="font-bold text-slate-800">{tx.waktu}</p>
                            <p className="text-[10px] text-slate-500">{branchName}</p>
                          </td>
                          <td className="px-2.5 sm:px-3 py-2.5">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-bri-orange">
                                {tx.jenis}
                              </span>
                              {walletLabel && (
                                <span className="text-[10px] font-semibold text-slate-400">
                                  • {walletLabel}
                                </span>
                              )}
                            </div>
                            {tx.nomor && (
                              <p className="font-semibold text-slate-700 mt-0.5">{tx.nomor}</p>
                            )}
                            <p
                              title={tx.keterangan || '-'}
                              className="text-[10px] text-slate-400 max-w-[150px] sm:max-w-[200px] truncate"
                            >
                              {tx.keterangan || '-'}
                            </p>
                          </td>
                          <td className="px-2.5 sm:px-3 py-2.5 text-right text-slate-600">
                            {formatRp(tx.modal)}
                          </td>
                          <td className="px-2.5 sm:px-3 py-2.5 text-right font-extrabold text-slate-900">
                            {formatRp(tx.jual)}
                          </td>
                          <td
                            className={`px-2.5 sm:px-3 py-2.5 text-right font-bold ${
                              laba >= 0 ? 'text-emerald-600' : 'text-red-600'
                            }`}
                          >
                            {formatRp(laba)}
                          </td>
                          <td className="px-2.5 sm:px-3 py-2.5 text-center">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => printThermalReceipt(tx, branchName)}
                                title="Cetak Struk"
                                className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                              {isOwner && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openConfirm(
                                      'Hapus Transaksi',
                                      'Yakin ingin menghapus transaksi ini? Saldo akan otomatis dihitung ulang.',
                                      () => deleteTransaction(tx.id)
                                    )
                                  }
                                  className="px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[10px] font-bold cursor-pointer"
                                >
                                  Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Pendapatan Sampingan / Titipan (Warung, Parfum, Lampu) */}
          <div className="treasury-card rounded-2xl p-4 sm:p-5 h-fit">
            <div className="mb-4 pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 leading-tight truncate">
                Catat Fee Sampingan / Titipan
              </h3>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                Warung, Parfum &amp; Lampu masuk laci
              </p>
            </div>

            <form onSubmit={handleSideSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Loket / Cabang</label>
                <select
                  value={effectiveSideBranchId}
                  onChange={(e) => setSideBranchId(e.target.value)}
                  disabled={!isOwner}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold bg-white disabled:bg-slate-100 disabled:text-slate-600"
                >
                  {state.branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kategori Sampingan
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {sideTypes.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSideJenis(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        effectiveSideJenis === st
                          ? 'bg-gradient-to-r from-bri-navy to-bri-dark text-white border-bri-navy'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Fee {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-700 mb-1">
                  Nominal Fee / Pendapatan (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={sideFeeText}
                  onChange={(e) => {
                    const n = parseRp(e.target.value);
                    setSideFeeText(n ? formatInputRp(n) : '');
                  }}
                  placeholder="10.000"
                  className="w-full h-10 px-3 rounded-xl border border-emerald-300 text-[13px] font-bold font-money focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[2000, 5000, 10000, 15000, 20000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSideFeeText(formatInputRp(val))}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-bri-light hover:text-bri-blue text-slate-700 text-[11px] font-bold cursor-pointer"
                    >
                      {val / 1000}rb
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Keterangan</label>
                <input
                  type="text"
                  value={sideKet}
                  onChange={(e) => setSideKet(e.target.value)}
                  placeholder="Contoh: Parfum botol 30ml / Lampu 12W"
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-bri-blue outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-bri-navy to-bri-dark hover:opacity-95 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
              >
                Simpan Fee {effectiveSideJenis}
              </button>
            </form>
          </div>

          {/* Riwayat Sampingan */}
          <div className="lg:col-span-2 treasury-card rounded-2xl overflow-hidden h-fit">
            <div className="p-4 sm:px-5 border-b border-slate-100 flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-slate-900 leading-tight truncate">
                  Riwayat Fee Sampingan / Titipan
                </h3>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  Masuk rekap Owner &amp; laporan shift
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-bri-light text-bri-blue border border-blue-200/70 text-[11px] font-extrabold font-num">
                {sideList.length} Catatan
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="treasury-table font-num">
                <thead className="bg-slate-50/90 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200/70">
                  <tr>
                    <th className="px-2.5 sm:px-3 py-2.5">Waktu / Loket</th>
                    <th className="px-2.5 sm:px-3 py-2.5">Kategori</th>
                    <th className="px-2.5 sm:px-3 py-2.5">Keterangan</th>
                    <th className="px-2.5 sm:px-3 py-2.5 text-right">Nominal Fee</th>
                    {isOwner && <th className="px-2.5 sm:px-3 py-2.5 text-center">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sideList.length === 0 ? (
                    <tr>
                      <td colSpan={isOwner ? 5 : 4} className="px-4 py-8 text-center text-slate-400">
                        Belum ada catatan Warung / Parfum / Lampu hari ini.
                      </td>
                    </tr>
                  ) : (
                    sideList.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="px-2.5 sm:px-3 py-2.5">
                          <p className="font-bold text-slate-800">{tx.waktu}</p>
                          <p className="text-[10px] text-slate-500">
                            {getBranchName(state.branches, tx.branchId)}
                          </p>
                        </td>
                        <td className="px-2.5 sm:px-3 py-2.5">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-bri-orange">
                            Fee {tx.jenis}
                          </span>
                        </td>
                        <td
                          title={tx.keterangan || '-'}
                          className="px-2.5 sm:px-3 py-2.5 text-slate-500 max-w-[160px] sm:max-w-[220px] truncate"
                        >
                          {tx.keterangan || '-'}
                        </td>
                        <td className="px-2.5 sm:px-3 py-2.5 text-right font-extrabold text-emerald-700">
                          +{formatRp(tx.feeAgen ?? tx.nominal)}
                        </td>
                        {isOwner && (
                          <td className="px-2.5 sm:px-3 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                openConfirm(
                                  'Hapus Catatan Sampingan',
                                  'Yakin ingin menghapus catatan fee ini?',
                                  () => deleteTransaction(tx.id)
                                )
                              }
                              className="px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[10px] font-bold cursor-pointer"
                            >
                              Hapus
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
