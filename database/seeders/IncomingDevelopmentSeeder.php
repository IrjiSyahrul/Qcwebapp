<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class IncomingDevelopmentSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        DB::table('IMLHeader')->insertOrIgnore([
            ['IDMill' => 'MILL01', 'NoIML' => 10001, 'IDSupplier' => 'SUP001', 'IDJenisKendaraan' => 'TRUCK', 'NoPolisi' => 'D 1234 AB', 'TglDaftar' => $now],
            ['IDMill' => 'MILL01', 'NoIML' => 10002, 'IDSupplier' => 'SUP002', 'IDJenisKendaraan' => 'TRONTON', 'NoPolisi' => 'D 5678 CD', 'TglDaftar' => $now],
            ['IDMill' => 'MILL01', 'NoIML' => 10003, 'IDSupplier' => 'SUP003', 'IDJenisKendaraan' => 'TRUCK', 'NoPolisi' => 'F 9012 EF', 'TglDaftar' => $now],
        ]);

        DB::table('Scale')->insertOrIgnore([
            ['IDMill' => 'MILL01', 'NoTimbang' => 1, 'NoIML' => 10001, 'TglTimbang1' => $now->copy()->subMinutes(40), 'BeratTimbang1' => 18200, 'Netto' => null],
            ['IDMill' => 'MILL01', 'NoTimbang' => 2, 'NoIML' => 10002, 'TglTimbang1' => $now->copy()->subMinutes(25), 'BeratTimbang1' => 21500, 'Netto' => 0],
            ['IDMill' => 'MILL01', 'NoTimbang' => 3, 'NoIML' => 10003, 'TglTimbang1' => $now->copy()->subMinutes(10), 'BeratTimbang1' => 19800, 'Netto' => null],
        ]);
    }
}
