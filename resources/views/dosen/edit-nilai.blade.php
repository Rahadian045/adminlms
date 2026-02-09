<!-- resources/views/dosen/edit-nilai.blade.php -->
<div class="content-area">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
            <h3 class="fw-bold mb-1">
                <i class="fas fa-edit me-2"></i> Edit Nilai Tugas
            </h3>
            <p class="mb-0 opacity-75">
                {{ $tugas->nama_soal }} - {{ $mahasiswa->name }} ({{ $mahasiswa->nim }})
            </p>
        </div>
        
        <div class="d-flex gap-2">
            <a href="{{ route('dosen.tugas.penilaian.cepat', $tugas->id_tugas) }}" 
               class="btn btn-outline-secondary">
                <i class="fas fa-list me-1"></i> Daftar Penilaian
            </a>
            <a href="{{ route('dosen.rekap-penilaian') }}" 
               class="btn btn-outline-primary">
                <i class="fas fa-arrow-left me-1"></i> Kembali
            </a>
        </div>
    </div>
    
    <div class="row">
        <!-- Left Column - Form Input -->
        <div class="col-md-6">
            <div class="card shadow-sm mb-4">
                <div class="card-header bg-primary text-white">
                    <h5 class="mb-0">
                        <i class="fas fa-edit me-2"></i> Form Penilaian
                    </h5>
                </div>
                <div class="card-body">
                    <form id="formEditNilai">
                        @csrf
                        
                        <!-- Nilai Input -->
                        <div class="mb-4">
                            <label class="form-label fw-bold">Nilai</label>
                            <input type="number" 
                                   class="form-control form-control-lg" 
                                   id="inputNilai"
                                   name="nilai"
                                   value="{{ number_format($nilaiAkhir, 2) }}"
                                   min="0" 
                                   max="100"
                                   step="0.01"
                                   required>
                            <small class="text-muted">Masukkan nilai antara 0 - 100</small>
                            
                            <!-- Progress Bar -->
                            <div class="mt-2">
                                <div class="progress" style="height: 8px;">
                                    <div class="progress-bar" 
                                         id="nilaiProgress"
                                         style="width: {{ min($nilaiAkhir, 100) }}%"></div>
                                </div>
                                <div class="d-flex justify-content-between mt-1">
                                    <small>0</small>
                                    <small id="nilaiDisplay">{{ number_format($nilaiAkhir, 1) }}</small>
                                    <small>100</small>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Status Remedial -->
                        <div class="mb-4">
                            <label class="form-label fw-bold">Status</label>
                            <div class="form-check">
                                <input class="form-check-input" 
                                       type="radio" 
                                       name="status_remedial" 
                                       id="statusLulus"
                                       value="Lulus"
                                       {{ $statusRemedial == 'Lulus' ? 'checked' : '' }}>
                                <label class="form-check-label text-success fw-bold" for="statusLulus">
                                    <i class="fas fa-check-circle me-1"></i> Lulus
                                </label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input" 
                                       type="radio" 
                                       name="status_remedial" 
                                       id="statusRemedial"
                                       value="Remedial"
                                       {{ $statusRemedial == 'Remedial' ? 'checked' : '' }}>
                                <label class="form-check-label text-warning fw-bold" for="statusRemedial">
                                    <i class="fas fa-exclamation-triangle me-1"></i> Remedial
                                </label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input" 
                                       type="radio" 
                                       name="status_remedial" 
                                       id="statusTidakLulus"
                                       value="Tidak Lulus"
                                       {{ $statusRemedial == 'Tidak Lulus' ? 'checked' : '' }}>
                                <label class="form-check-label text-danger fw-bold" for="statusTidakLulus">
                                    <i class="fas fa-times-circle me-1"></i> Tidak Lulus
                                </label>
                            </div>
                        </div>
                        
                        <!-- Catatan untuk seluruh tugas -->
                        <div class="mb-4">
                            <label class="form-label fw-bold">Catatan Dosen</label>
                            <textarea class="form-control" 
                                      name="catatan_dosen" 
                                      rows="4"
                                      placeholder="Masukkan catatan untuk mahasiswa...">{{ $catatanDosen }}</textarea>
                        </div>
                        
                        <!-- Keterangan tambahan -->
                        <div class="mb-4">
                            <label class="form-label fw-bold">Keterangan</label>
                            <textarea class="form-control" 
                                      name="keterangan" 
                                      rows="3"
                                      placeholder="Masukkan keterangan tentang penilaian...">{{ $keterangan }}</textarea>
                        </div>
                        
                        <!-- Submit Button -->
                        <div class="d-grid gap-2">
                            <button type="submit" class="btn btn-primary btn-lg">
                                <i class="fas fa-save me-2"></i> Simpan Perubahan
                            </button>
                            <button type="button" class="btn btn-outline-secondary" onclick="history.back()">
                                <i class="fas fa-times me-2"></i> Batal
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
        
        <!-- Right Column - Detail Jawaban -->
        <div class="col-md-6">
            <div class="card shadow-sm mb-4">
                <div class="card-header bg-info text-white">
                    <h5 class="mb-0">
                        <i class="fas fa-file-alt me-2"></i> Detail Jawaban
                    </h5>
                </div>
                <div class="card-body">
                    <!-- Summary -->
                    <div class="alert alert-info">
                        <div class="d-flex justify-content-between">
                            <div>
                                <strong>Total Skor:</strong>
                                <h4 class="mt-1">{{ number_format($totalSkorDidapat, 1) }} / {{ $totalSkorMaksimal }}</h4>
                            </div>
                            <div class="text-end">
                                <strong>Persentase:</strong>
                                <h4 class="mt-1 text-primary">
                                    {{ $totalSkorMaksimal > 0 ? round(($totalSkorDidapat / $totalSkorMaksimal) * 100, 1) : 0 }}%
                                </h4>
                            </div>
                        </div>
                    </div>
                    
                    <!-- List Soal -->
                    @foreach($detailSoal as $soal)
                    <div class="mb-3 p-3 border rounded">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="fw-bold mb-0">Soal #{{ $soal['nomor'] }}</h6>
                            <span class="badge {{ $soal['tipe'] == 'essay' ? 'bg-info' : 'bg-primary' }}">
                                {{ $soal['tipe'] == 'essay' ? 'Essay' : 'Pilihan Ganda' }}
                            </span>
                        </div>
                        
                        <p class="mb-2">{{ $soal['soal'] }}</p>
                        
                        @if($soal['tipe'] == 'pilihan_ganda')
                            <div class="mb-2">
                                <small class="text-muted">Jawaban Mahasiswa:</small>
                                <div class="p-2 bg-light rounded">
                                    <strong>{{ $soal['jawaban_mahasiswa'] }}</strong>
                                    @if(isset($soal['opsi_jawaban'][$soal['jawaban_mahasiswa']]))
                                        - {{ $soal['opsi_jawaban'][$soal['jawaban_mahasiswa']] }}
                                    @endif
                                </div>
                            </div>
                            
                            <div class="mb-2">
                                <small class="text-muted">Jawaban Benar:</small>
                                <div class="p-2 bg-light rounded">
                                    <strong class="text-success">{{ $soal['jawaban_benar'] }}</strong>
                                    @if(isset($soal['opsi_jawaban'][$soal['jawaban_benar']]))
                                        - {{ $soal['opsi_jawaban'][$soal['jawaban_benar']] }}
                                    @endif
                                </div>
                            </div>
                            
                            <div class="d-flex justify-content-between">
                                <div>
                                    <small class="text-muted">Status:</small>
                                    <span class="badge {{ $soal['status'] == 'benar' ? 'bg-success' : 'bg-danger' }}">
                                        {{ $soal['status'] == 'benar' ? 'Benar' : 'Salah' }}
                                    </span>
                                </div>
                                <div>
                                    <small class="text-muted">Skor:</small>
                                    <span class="fw-bold">{{ $soal['skor_didapat'] }} / {{ $soal['skor_maksimal'] }}</span>
                                </div>
                            </div>
                            
                        @else
                            <!-- Essay Question -->
                            <div class="mb-2">
                                <small class="text-muted">Jawaban Mahasiswa:</small>
                                <div class="p-3 bg-light rounded">
                                    {{ $soal['jawaban_mahasiswa'] ?? 'Belum dijawab' }}
                                </div>
                            </div>
                            
                            <div class="row mb-2">
                                <div class="col-md-6">
                                    <label class="form-label small">Skor Essay</label>
                                    <input type="number"
                                           class="form-control form-control-sm"
                                           name="skor_essay[{{ $soal['nomor'] - 1 }}]"
                                           value="{{ $soal['skor_didapat'] ?? 0 }}"
                                           min="0"
                                           max="{{ $soal['skor_maksimal'] }}"
                                           step="0.5">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label small">Keterangan</label>
                                    <textarea class="form-control form-control-sm"
                                              name="keterangan_essay[{{ $soal['nomor'] - 1 }}]"
                                              rows="2"
                                              placeholder="Catatan...">{{ $soal['keterangan'] ?? '' }}</textarea>
                                </div>
                            </div>
                        @endif
                    </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
</div>

<!-- JavaScript -->
<script>
document.addEventListener('DOMContentLoaded', function() {
    const nilaiInput = document.getElementById('inputNilai');
    const nilaiProgress = document.getElementById('nilaiProgress');
    const nilaiDisplay = document.getElementById('nilaiDisplay');
    
    // Update progress bar
    function updateProgressBar() {
        const nilai = parseFloat(nilaiInput.value) || 0;
        const clampedNilai = Math.min(Math.max(nilai, 0), 100);
        
        // Update progress bar width
        nilaiProgress.style.width = clampedNilai + '%';
        
        // Update progress bar color
        if (clampedNilai >= 70) {
            nilaiProgress.className = 'progress-bar bg-success';
        } else if (clampedNilai >= 50) {
            nilaiProgress.className = 'progress-bar bg-warning';
        } else {
            nilaiProgress.className = 'progress-bar bg-danger';
        }
        
        // Update display
        nilaiDisplay.textContent = clampedNilai.toFixed(1);
        
        // Update status radio
        if (clampedNilai >= 70) {
            document.getElementById('statusLulus').checked = true;
        } else if (clampedNilai >= 50) {
            document.getElementById('statusRemedial').checked = true;
        } else {
            document.getElementById('statusTidakLulus').checked = true;
        }
    }
    
    // Event listener for nilai input
    nilaiInput.addEventListener('input', updateProgressBar);
    nilaiInput.addEventListener('change', updateProgressBar);
    
    // Initial update
    updateProgressBar();
    
    // Form submission
    document.getElementById('formEditNilai').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        
        // Show loading
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Menyimpan...';
        submitBtn.disabled = true;
        
        fetch("{{ route('dosen.tugas.simpan.nilai', [$tugas->id_tugas, $mahasiswa->id]) }}", {
            method: 'POST',
            body: formData,
            headers: {
                'X-CSRF-TOKEN': '{{ csrf_token() }}'
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: data.message,
                    timer: 2000,
                    showConfirmButton: false
                });
                
                // Redirect after 2 seconds
                setTimeout(() => {
                    window.location.href = "{{ route('dosen.rekap-penilaian') }}";
                }, 2000);
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data.message
                });
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        })
        .catch(error => {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Terjadi kesalahan jaringan'
            });
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    });
});
</script>