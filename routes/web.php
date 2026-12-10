
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\IncomingController;

// Halaman utama
Route::inertia('/', 'welcome')->name('home');

// QC Incoming Dashboard
Route::get('/incoming', [IncomingController::class, 'index'])
    ->name('incoming.index');

// Simpan hasil QC
Route::post('/incoming/qc', [IncomingController::class, 'store'])
    ->name('incoming.qc.store');
