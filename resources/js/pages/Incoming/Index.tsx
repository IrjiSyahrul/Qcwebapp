import React, { useMemo, useRef, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';

type Transaction = {
  idMill: string; noTimbang: number; noIml: number | null; date: string | null;
  weight1: number | null; netto: number | null; vendor: string; vehicleType: string;
  plateNumber: string; material: string; qcStatus: 'pending' | 'completed'; inspectionId: number | null;
};

type Props = { transactions: Transaction[] };

const dateLabel = (value: string | null) => value
  ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  : '—';

export default function Index({ transactions }: Props) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const form = useForm({
    id_mill: '', no_iml: '', moisture_content: '', impurities: '', others: '',
    photos: [] as File[],
  });

  const filtered = useMemo(() => transactions.filter((item) => {
    const term = search.toLowerCase();
    const matches = [item.noIml, item.plateNumber, item.vendor, item.idMill]
      .some((v) => String(v ?? '').toLowerCase().includes(term));
    return matches && (status === 'all' || item.qcStatus === status);
  }), [transactions, search, status]);

  const openForm = (item: Transaction) => {
    form.reset(); form.clearErrors(); setPreviews([]); setSelected(item);
    form.setData({ id_mill: item.idMill, no_iml: String(item.noIml ?? ''), moisture_content: '', impurities: '', others: '', photos: [] });
  };

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    const accepted = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const remaining = 10 - form.data.photos.length;
    const next = accepted.slice(0, remaining);
    const combined = [...form.data.photos, ...next];
    form.setData('photos', combined);
    setPreviews(combined.map((f) => URL.createObjectURL(f)));
    if (fileInput.current) fileInput.current.value = '';
  };

  const removePhoto = (index: number) => {
    const files = form.data.photos.filter((_, i) => i !== index);
    setFormPhotos(files);
  };
  const setFormPhotos = (files: File[]) => {
    previews.forEach((url) => URL.revokeObjectURL(url));
    form.setData('photos', files);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    form.post('/incoming/qc', {
      forceFormData: true,
      onSuccess: () => { setSelected(null); setPreviews([]); },
    });
  };

  return <>
    <Head title="QC Incoming" />
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-[#b91c2b] text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-red-100">Quality Control</p><h1 className="text-xl font-bold">Incoming Inspection</h1></div>
          <div className="rounded-lg bg-yellow-300 px-4 py-2 text-sm font-bold text-slate-900">QC INCOMING</div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><h2 className="text-2xl font-bold">Dashboard QC Incoming</h2><p className="mt-1 text-sm text-slate-500">Daftar kendaraan yang sudah menyelesaikan timbang 1.</p></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3"><p className="text-xs text-slate-500">Total kendaraan</p><p className="text-2xl font-bold">{transactions.length}</p></div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3"><p className="text-xs text-slate-500">Menunggu QC</p><p className="text-2xl font-bold text-amber-600">{transactions.filter(x => x.qcStatus === 'pending').length}</p></div>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
            <div><h3 className="font-semibold">Kendaraan masuk</h3><p className="text-xs text-slate-500">Sumber transaksi: Scale + IMLHeader</p></div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari No IML, vendor, nopol..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-red-500 sm:w-64" />
              <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm"><option value="all">Semua status</option><option value="pending">Menunggu QC</option><option value="completed">Sudah QC</option></select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600"><tr>
                <th className="px-4 py-3">Tanggal timbang 1</th><th className="px-4 py-3">No IML</th><th className="px-4 py-3">Vendor / ID</th><th className="px-4 py-3">No Polisi</th><th className="px-4 py-3">Jenis kendaraan</th><th className="px-4 py-3">Berat 1</th><th className="px-4 py-3">Material</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Aksi</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => <tr key={`${item.idMill}-${item.noTimbang}`} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3">{dateLabel(item.date)}</td><td className="px-4 py-3 font-semibold">{item.noIml ?? '—'}</td><td className="px-4 py-3">{item.vendor}</td><td className="px-4 py-3 font-medium">{item.plateNumber}</td><td className="px-4 py-3">{item.vehicleType}</td><td className="px-4 py-3">{item.weight1?.toLocaleString('id-ID') ?? '—'}</td><td className="px-4 py-3">{item.material}</td>
                  <td className="px-4 py-3">{item.qcStatus === 'completed' ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Sudah QC</span> : <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Menunggu QC</span>}</td>
                  <td className="px-4 py-3 text-right">{item.qcStatus === 'pending' ? <button onClick={() => openForm(item)} className="rounded-lg bg-[#b91c2b] px-3 py-2 text-xs font-bold text-white hover:bg-red-800">INPUT QC</button> : <button disabled className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">DETAIL QC</button>}</td>
                </tr>)}
                {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-12 text-center text-slate-500">Tidak ada transaksi yang sesuai filter.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">Menampilkan {filtered.length} dari {transactions.length} transaksi. Syarat Input QC: TglTimbang1 tersedia; Netto tidak menjadi syarat.</div>
        </section>
      </main>
    </div>

    {selected && <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-5" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}>
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-red-700">QC Incoming</p><h3 className="text-lg font-bold">Input pemeriksaan kualitas</h3></div><button onClick={() => setSelected(null)} className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100" aria-label="Tutup">×</button></div>
        <form onSubmit={submit} className="space-y-5 p-5">
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <Info label="Tanggal timbang 1" value={dateLabel(selected.date)} /><Info label="Vendor / ID" value={selected.vendor} /><Info label="No IML" value={String(selected.noIml ?? '—')} /><Info label="No Polisi" value={selected.plateNumber} /><Info label="Jenis kendaraan" value={selected.vehicleType} /><Info label="Material" value={selected.material} />
          </div>
          <div><h4 className="mb-3 font-semibold">QC Input</h4><div className="grid gap-4 sm:grid-cols-3">
            <Field label="Moisture Content (MC) %" value={form.data.moisture_content} error={form.errors.moisture_content} onChange={v => form.setData('moisture_content', v)} />
            <Field label="Impurities (IM) %" value={form.data.impurities} error={form.errors.impurities} onChange={v => form.setData('impurities', v)} />
            <Field label="Others (OT) %" value={form.data.others} error={form.errors.others} onChange={v => form.setData('others', v)} />
          </div></div>
          <div>
            <div className="mb-2 flex items-center justify-between"><div><h4 className="font-semibold">Foto pemeriksaan</h4><p className="text-xs text-slate-500">Unggah 1–10 foto. Format JPG, PNG, atau WEBP; maksimal 10 MB per foto.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{form.data.photos.length}/10</span></div>
            <input ref={fileInput} type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={e => addPhotos(e.target.files)} />
            <button type="button" disabled={form.data.photos.length >= 10} onClick={() => fileInput.current?.click()} className="w-full rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 text-sm font-semibold text-slate-600 hover:border-red-400 hover:bg-red-50 disabled:opacity-40">＋ Ambil foto / pilih dari galeri</button>
            {form.errors.photos && <p className="mt-1 text-xs text-red-600">{form.errors.photos}</p>}
            {previews.length > 0 && <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">{previews.map((url, i) => <div key={url} className="relative overflow-hidden rounded-lg border border-slate-200"><img src={url} alt={`Foto QC ${i + 1}`} className="aspect-square w-full object-cover"/><span className="absolute left-2 top-2 rounded bg-slate-900/70 px-2 py-1 text-xs text-white">{i + 1}</span><button type="button" onClick={() => removePhoto(i)} className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-xs font-bold text-red-700">×</button></div>)}</div>}
          </div>
          {form.errors.no_iml && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{form.errors.no_iml}</p>}
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end"><button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold">Batal</button><button disabled={form.processing || form.data.photos.length < 1} className="rounded-lg bg-[#b91c2b] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{form.processing ? 'Menyimpan...' : 'Simpan hasil QC'}</button></div>
        </form>
      </div>
    </div>}
  </>;
}

function Info({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-slate-500">{label}</p><p className="mt-0.5 font-semibold">{value}</p></div>; }
function Field({ label, value, error, onChange }: { label: string; value: string; error?: string; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-medium">{label}</span><input type="number" inputMode="decimal" min="0" max="100" step="0.000001" value={value} onChange={e => onChange(e.target.value)} placeholder="0.00" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-red-500"/><span className="mt-1 block min-h-4 text-xs text-red-600">{error}</span></label>;
}
