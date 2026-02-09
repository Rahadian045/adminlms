export default function ProgramStudi() {
    return (
        <section
            style={{
                padding: '90px 0',
                background: 'linear-gradient(180deg, rgba(128,0,128,0.08), rgba(128,0,128,0.02))'
            }}
        >
            {/* CSS dalam komponen */}
            <style jsx>{`
                /* Custom CSS untuk 5 kolom di layar besar */
                @media (min-width: 992px) {
                    .col-lg-2_4 {
                        flex: 0 0 auto;
                        width: 20%;
                    }
                }
                
                .prodi-card {
                    padding: 1.25rem !important;
                    transition: transform 0.3s ease;
                    border: none;
                    border-radius: 12px;
                    box-shadow: 0 4px 12px rgba(128, 0, 128, 0.08);
                    height: 100%;
                }
                
                .prodi-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 8px 20px rgba(128, 0, 128, 0.12);
                }
                
                .prodi-icon {
                    width: 60px;
                    height: 60px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, rgba(128,0,128,0.1), rgba(128,0,128,0.05));
                    border-radius: 12px;
                    margin: 0 auto;
                    font-size: 1.8rem;
                    color: #6a0dad;
                }
                
                .text-purple {
                    color: #6a0dad !important;
                }
                
                .card-title {
                    font-size: 0.95rem;
                    margin-top: 0.75rem;
                    margin-bottom: 0.25rem;
                }
                
                .card-description {
                    font-size: 0.8rem;
                    line-height: 1.3;
                    margin-bottom: 0;
                }
            `}</style>

            <div className="container">

                {/* HEADER */}
                <div className="text-center mb-5">
                    <h3 className="fw-bold text-purple">
                        Program Studi FKIP
                    </h3>
                    <p className="text-muted mt-2">
                        Program studi unggulan yang membentuk pendidik profesional, adaptif,
                        dan berdaya saing di era digital.
                    </p>
                </div>

                {/* CONTENT */}
                <div className="row g-4 justify-content-center">

                    {/* PGPAUD */}
                    <div className="col-6 col-md-4 col-lg-2_4">
                        <div className="prodi-card p-3">
                            <div className="prodi-icon">
                                <i className="fas fa-child"></i>
                            </div>
                            <h5 className="fw-bold text-purple card-title">PGPAUD</h5>
                            <p className="text-muted card-description">
                                Pendidikan Guru Pendidikan Anak Usia Dini
                            </p>
                        </div>
                    </div>

                    {/* PGSD */}
                    <div className="col-6 col-md-4 col-lg-2_4">
                        <div className="prodi-card p-3">
                            <div className="prodi-icon">
                                <i className="fas fa-school"></i>
                            </div>
                            <h5 className="fw-bold text-purple card-title">PGSD</h5>
                            <p className="text-muted card-description">
                                Pendidikan Guru Sekolah Dasar
                            </p>
                        </div>
                    </div>

                    {/* PBSI */}
                    <div className="col-6 col-md-4 col-lg-2_4">
                        <div className="prodi-card p-3">
                            <div className="prodi-icon">
                                <i className="fas fa-book-open"></i>
                            </div>
                            <h5 className="fw-bold text-purple card-title">PBSI</h5>
                            <p className="text-muted card-description">
                                Pendidikan Bahasa dan Sastra Indonesia
                            </p>
                        </div>
                    </div>

                    {/* PIF */}
                    <div className="col-6 col-md-4 col-lg-2_4">
                        <div className="prodi-card p-3">
                            <div className="prodi-icon">
                                <i className="fas fa-laptop-code"></i>
                            </div>
                            <h5 className="fw-bold text-purple card-title">PIF</h5>
                            <p className="text-muted card-description">
                                Pendidikan Informatika
                            </p>
                        </div>
                    </div>

                    {/* PIPA */}
                    <div className="col-6 col-md-4 col-lg-2_4">
                        <div className="prodi-card p-3">
                            <div className="prodi-icon">
                                <i className="fas fa-flask"></i>
                            </div>
                            <h5 className="fw-bold text-purple card-title">PIPA</h5>
                            <p className="text-muted card-description">
                                Pendidikan Ilmu Pengetahuan Alam
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}