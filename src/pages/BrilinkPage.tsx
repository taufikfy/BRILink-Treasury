import { Printer } from 'lucide-react';
import { FormBrilink } from '../components/transactions/FormBrilink';
import { useAuth } from '../context/AuthContext';
import { isTarikType } from '../utils/feePresets';
import { formatRp, getBranchName, getWalletName, printThermalReceipt } from '../utils/format';

export function BrilinkPage() {
  const { state, currentUser, isOwner, openConfirm, deleteTransaction } = useAuth();

  const list = state.transactions.filter((tx) => {
    if (tx.kategori !== 'brilink') return false;
    if (!isOwner && tx.branchId !== currentUser?.branchId) return false;
    return true;
  });

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <FormBrilink />

      <div className="lg:col-span-2 treasury-card rounded-2xl overflow-hidden h-fit">
        <div className="px-4 py-3.5 sm:px-5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-slate-900 leading-tight truncate">
              Riwayat Transaksi BRILink
            </h3>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">Operasional hari ini</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-bri-light text-bri-blue border border-blue-200/70 text-[11px] font-extrabold font-num">
            {list.length} Trx
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="treasury-table font-num">
            <thead className="bg-slate-50/90 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200/70">
              <tr>
                <th className="px-2.5 sm:px-3 py-2.5">Waktu / Loket</th>
                <th className="px-2.5 sm:px-3 py-2.5">Jenis &amp; Dompet</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-right">Nominal</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-right">Fee / Minus Bank</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    Belum ada transaksi BRILink.
                  </td>
                </tr>
              ) : (
                list.map((tx) => {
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
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isTarikType(tx.jenis)
                                ? 'bg-orange-100 text-bri-orange'
                                : 'bg-bri-light text-bri-blue'
                            }`}
                          >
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
                      <td className="px-2.5 sm:px-3 py-2.5 text-right font-extrabold text-slate-900">
                        {formatRp(tx.nominal)}
                      </td>
                      <td className="px-2.5 sm:px-3 py-2.5 text-right">
                        <p className="text-emerald-600 font-bold">+{formatRp(tx.feeAgen)}</p>
                        {(tx.feeBrilink ?? 0) > 0 && (
                          <p className="text-[10px] text-red-500">-{formatRp(tx.feeBrilink)}</p>
                        )}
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
    </section>
  );
}
