export default function FaqLMS() {
    return (
        <section
            style={{
                padding: '90px 0',
                background: '#f8fbff'
            }}
        >
            <div className="container">

                <div className="row align-items-center g-5">

                    {/* LEFT TEXT */}
                    <div className="col-lg-5">
                        <h3 className="fw-bold text-purple mb-3">
                            Punya Pertanyaan?
                            <br />Silakan Cek FAQ LMS FKIP
                        </h3>
                        <p className="text-muted">
                            Temukan jawaban atas pertanyaan yang sering diajukan
                            terkait penggunaan LMS FKIP untuk mendukung proses
                            pembelajaran digital yang efektif dan terintegrasi.
                        </p>

                        <a href="#" className="header-btn header-btn-primary mt-3">
                            <i className="fas fa-question-circle me-2"></i>
                            FAQ Selengkapnya
                        </a>
                    </div>

                    {/* RIGHT FAQ */}
                    <div className="col-lg-7">
                        <div className="accordion" id="faqAccordion">

                            {faqData.map((item, index) => (
                                <div className="accordion-item border-0 mb-3 shadow-sm rounded-4" key={index}>
                                    <h2 className="accordion-header">
                                        <button
                                            className={`accordion-button ${index !== 0 ? 'collapsed' : ''}`}
                                            type="button"
                                            data-bs-toggle="collapse"
                                            data-bs-target={`#faq${index}`}
                                        >
                                            {item.question}
                                        </button>
                                    </h2>
                                    <div
                                        id={`faq${index}`}
                                        className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                                        data-bs-parent="#faqAccordion"
                                    >
                                        <div className="accordion-body text-muted">
                                            {item.answer}
                                        </div>
                                    </div>
                                </div>
                            ))}

                        </div>
                    </div>

                </div>

            </div>
        </section>
    );
}

const faqData = [
    {
        question: 'Apa itu LMS FKIP?',
        answer:
            'LMS FKIP adalah Learning Management System yang digunakan untuk mendukung proses pembelajaran digital di Fakultas Keguruan dan Ilmu Pendidikan secara terintegrasi.'
    },
    {
        question: 'Siapa saja yang dapat menggunakan LMS FKIP?',
        answer:
            'LMS FKIP dapat digunakan oleh mahasiswa, dosen, serta pengelola akademik FKIP sesuai dengan peran dan kewenangannya.'
    },
    {
        question: 'Fitur apa saja yang tersedia di LMS FKIP?',
        answer:
            'LMS FKIP menyediakan pembelajaran online, forum diskusi, presensi digital, pengumpulan tugas, evaluasi pembelajaran, gamifikasi, dan perwalian akademik.'
    },
    {
        question: 'Bagaimana cara login ke LMS FKIP?',
        answer:
            'Pengguna dapat login menggunakan akun resmi yang telah terdaftar pada sistem akademik FKIP.'
    },
    {
        question: 'Apakah LMS FKIP bisa diakses melalui smartphone?',
        answer:
            'Ya. LMS FKIP dapat diakses melalui laptop, tablet, maupun smartphone dengan koneksi internet yang stabil.'
    },
    {
        question: 'Bagaimana jika mengalami kendala teknis?',
        answer:
            'Pengguna dapat menghubungi admin LMS FKIP atau menggunakan layanan bantuan yang tersedia.'
    }
];
