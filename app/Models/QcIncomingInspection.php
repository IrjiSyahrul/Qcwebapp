<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class QcIncomingInspection extends Model
{
    protected $table = 'qc_incoming_inspections';
    protected $guarded = [];

    public function photos(): HasMany
    {
        return $this->hasMany(QcIncomingPhoto::class, 'inspection_id');
    }
}
