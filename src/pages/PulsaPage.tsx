import { Printer } from 'lucide-react';
import { FormPulsa } from '../components/transactions/FormPulsa';
import { useAuth } from '../context/AuthContext';
import { formatRp, getBranchName, printThermalReceipt } from '../utils/format';

export function PulsaPage() {
  const { state, currentUser, isOwner, openConfirm, deleteTransaction } = useAuth();

  const list = state.transactions.filter((tx) => {
    if (tx.kategori !== 'pulsa') return false;
    if (!isOwner && tx.branchId !== currentUser?.branchId) return false;
    return true;
  });

  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <FormPulsa />

      <div className="lg:col-span-2 treasury-card rounded-2xl overflow-hidden">
        <div className="p-4 sm:px-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">Riwayat Pulsa / Data / Token</h3>
            <p className="text-[11px] text-slate-500">Penjualan produk digital &amp; PPOB hari ini</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-orange-50 text-bri-orange border border-orange-200/80 text-[11px] font-extrabold font-num">
            {list.length} Trx
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="treasury-table font-num">
            <thead className="bg-slate-50/90 text-slate-500 uppercase text-[9.5px] sm:text-[10px] font-bold tracking-wider border-b border-slate-200/70">
              <tr>
                <th className="px-2.5 sm:px-3 py-2.5">Waktu / Cabang</th>
                <th className="px-2.5 sm:px-3 py-2.5">Produk &amp; Nomor</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-right">Modal</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-right">Jual</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-right">Laba</th>
                <th className="px-2.5 sm:px-3 py-2.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Belum ada transaksi Pulsa / Data / Token.
                  </td>
                </tr>
              ) : (
                list.map((tx) => {
                  const laba = (tx.jual ?? 0) - (tx.modal ?? 0);
                  const branchName = getBranchName(state.branches, tx.branchId);
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="px-2.5 sm:px-3 py-2.5">
                        <p className="font-bold text-slate-800">{tx.waktu}</p>
                        <p className="text-[10px] text-slate-500">{branchName}</p>
                      </td>
                      <td className="px-2.5 sm:px-3 py-2.5">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold bg-orange-100 text-bri-orange">
                          {tx.jenis}
                        </span>
                        <p className="font-semibold text-slate-700 mt-0.5">{tx.nomor}</p>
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
    </section>
  );
}
