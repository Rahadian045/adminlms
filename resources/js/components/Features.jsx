export default function Features() {
    return (
        <section style={{
        padding: '90px 0',
        background: 'linear-gradient(180deg, rgba(111,66,193,0.06), rgba(255,255,255,1))'
    }}>
            <div className="container">

                {/* TITLE */}
                <div className="text-center mb-5">
                    <h2 className="fw-bold text-purple">Fitur LMS FKIP</h2>
                    <p className="text-muted mt-2">
                        Fitur unggulan untuk mendukung pembelajaran digital yang modern dan terintegrasi
                    </p>
                </div>

                <div className="row align-items-center g-5">

                    {/* LEFT CONTENT */}
                    <div className="col-lg-6">
                        <div className="feature-box">

                            <div className="feature-item">
                                <i className="fas fa-chalkboard-teacher"></i>
                                <div>
                                    <h6>Pembelajaran Online</h6>
                                    <p>Akses materi, video, dan tugas secara fleksibel.</p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <i className="fas fa-comments"></i>
                                <div>
                                    <h6>Diskusi Interaktif</h6>
                                    <p>Forum diskusi dosen dan mahasiswa dalam satu platform.</p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <i className="fas fa-gamepad"></i>
                                <div>
                                    <h6>Gamifikasi</h6>
                                    <p>Sistem poin dan pencapaian untuk meningkatkan motivasi.</p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <i className="fas fa-user-check"></i>
                                <div>
                                    <h6>Presensi Digital</h6>
                                    <p>Presensi otomatis yang terintegrasi dengan perkuliahan.</p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <i className="fas fa-user-graduate"></i>
                                <div>
                                    <h6>Perwalian Akademik</h6>
                                    <p>Bimbingan dan monitoring akademik mahasiswa.</p>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* RIGHT IMAGE */}
                    <div className="col-lg-6">
                        <div className="feature-image-card">
                            <img
                                src="/images/fitur.png"
                                alt="Fitur LMS FKIP"
                            />
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
