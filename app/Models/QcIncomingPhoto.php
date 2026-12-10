<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QcIncomingPhoto extends Model
{
    protected $table = 'qc_incoming_photos';
    protected $guarded = [];

    public function inspection(): BelongsTo
    {
        return $this->belongsTo(QcIncomingInspection::class, 'inspection_id');
    }
}
