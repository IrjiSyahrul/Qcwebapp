<?php

namespace App\Http\Controllers;

use App\Models\QcIncomingInspection;
use App\Models\QcIncomingPhoto;
use App\Models\Scale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class IncomingController extends Controller
{
    public function index()
    {
        // Development: Scale and IMLHeader dibaca dari MySQL web_qc.
        // Netto sengaja tidak menjadi filter; syarat hanya TglTimbang1 tersedia.
        $rows = Scale::query()
            ->leftJoin('IMLHeader as h', function ($join) {
                $join->on('h.IDMill', '=', 'Scale.IDMill')
                    ->on('h.NoIML', '=', 'Scale.NoIML');
            })
            ->whereNotNull('Scale.TglTimbang1')
            ->select([
                'Scale.IDMill', 'Scale.NoTimbang', 'Scale.NoIML',
                'Scale.TglTimbang1', 'Scale.BeratTimbang1', 'Scale.Netto',
                'h.IDSupplier', 'h.IDJenisKendaraan', 'h.NoPolisi', 'h.TglDaftar',
            ])
            ->orderByDesc('Scale.TglTimbang1')
            ->get();

        $inspections = QcIncomingInspection::with('photos')->get()
            ->keyBy(fn ($item) => $item->id_mill.'|'.$item->no_iml);

        $transactions = $rows->map(function ($row) use ($inspections) {
            $inspection = $inspections->get($row->IDMill.'|'.$row->NoIML);

            return [
                'idMill' => $row->IDMill,
                'noTimbang' => $row->NoTimbang,
                'noIml' => $row->NoIML,
                'date' => $row->TglTimbang1,
                'weight1' => $row->BeratTimbang1,
                'netto' => $row->Netto,
                'vendor' => $row->IDSupplier ?: '—',
                'vehicleType' => $row->IDJenisKendaraan ?: '—',
                'plateNumber' => $row->NoPolisi ?: '—',
                'material' => '—',
                'qcStatus' => $inspection ? 'completed' : 'pending',
                'inspectionId' => $inspection?->id,
            ];
        })->values();

        return Inertia::render('Incoming/Index', [
            'transactions' => $transactions,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_mill' => ['required', 'string', 'max:10'],
            'no_iml' => ['required', 'integer'],
            'moisture_content' => ['required', 'numeric', 'between:0,100'],
            'impurities' => ['required', 'numeric', 'between:0,100'],
            'others' => ['nullable', 'numeric', 'between:0,100'],
            'photos' => ['required', 'array', 'min:1', 'max:10'],
            'photos.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ]);

        $eligible = Scale::query()
            ->where('IDMill', $validated['id_mill'])
            ->where('NoIML', $validated['no_iml'])
            ->whereNotNull('TglTimbang1')
            ->exists();

        if (! $eligible) {
            throw ValidationException::withMessages([
                'no_iml' => 'QC hanya dapat dimulai setelah Tanggal Timbang 1 tersedia.',
            ]);
        }

        if (QcIncomingInspection::where('id_mill', $validated['id_mill'])
            ->where('no_iml', $validated['no_iml'])->exists()) {
            throw ValidationException::withMessages([
                'no_iml' => 'Transaksi QC untuk No IML ini sudah pernah disimpan.',
            ]);
        }

        $storedPaths = [];

        try {
            DB::transaction(function () use ($validated, $request, &$storedPaths) {
                $inspection = QcIncomingInspection::create([
                    'id_mill' => $validated['id_mill'],
                    'no_iml' => $validated['no_iml'],
                    'moisture_content' => $validated['moisture_content'],
                    'impurities' => $validated['impurities'],
                    'others' => $validated['others'] ?? null,
                ]);

                foreach ($request->file('photos', []) as $index => $photo) {
                    $path = $photo->store('qc-incoming/'.$inspection->id, 'local');
                    $storedPaths[] = $path;

                    QcIncomingPhoto::create([
                        'inspection_id' => $inspection->id,
                        'photo_path' => $path,
                        'original_name' => $photo->getClientOriginalName(),
                        'sort_order' => $index + 1,
                    ]);
                }
            });
        } catch (\Throwable $exception) {
            foreach ($storedPaths as $path) {
                Storage::disk('local')->delete($path);
            }
            throw $exception;
        }

        return redirect()->route('incoming.index')->with('success', 'Hasil QC berhasil disimpan.');
    }
}
