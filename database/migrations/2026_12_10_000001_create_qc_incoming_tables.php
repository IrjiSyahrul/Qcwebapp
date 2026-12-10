<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Tabel operasional dummy untuk DEVELOPMENT MySQL saja.
        Schema::create('Scale', function (Blueprint $table) {
            $table->string('IDMill', 10);
            $table->integer('NoTimbang');
            $table->integer('NoIML')->nullable();
            $table->dateTime('TglTimbang1')->nullable();
            $table->integer('BeratTimbang1')->nullable();
            $table->integer('Netto')->nullable();
            $table->primary(['IDMill', 'NoTimbang']);
            $table->index(['IDMill', 'NoIML']);
        });

        Schema::create('IMLHeader', function (Blueprint $table) {
            $table->string('IDMill', 10);
            $table->integer('NoIML');
            $table->string('IDSupplier', 10)->nullable();
            $table->string('IDJenisKendaraan', 10)->nullable();
            $table->string('NoPolisi', 10)->nullable();
            $table->dateTime('TglDaftar')->nullable();
            $table->primary(['IDMill', 'NoIML']);
        });
        Schema::create('qc_incoming_inspections', function (Blueprint $table) {
            $table->id();
            $table->string('id_mill', 10);
            $table->unsignedInteger('no_iml');
            $table->decimal('moisture_content', 18, 6);
            $table->decimal('impurities', 18, 6);
            $table->decimal('others', 18, 6)->nullable();
            $table->timestamps();
            $table->unique(['id_mill', 'no_iml'], 'uq_qc_incoming_mill_iml');
        });

        Schema::create('qc_incoming_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inspection_id')->constrained('qc_incoming_inspections')->cascadeOnDelete();
            $table->string('photo_path', 500);
            $table->string('original_name', 255)->nullable();
            $table->unsignedTinyInteger('sort_order');
            $table->timestamps();
            $table->index(['inspection_id', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('IMLHeader');
        Schema::dropIfExists('Scale');
        Schema::dropIfExists('qc_incoming_photos');
        Schema::dropIfExists('qc_incoming_inspections');
    }
};
