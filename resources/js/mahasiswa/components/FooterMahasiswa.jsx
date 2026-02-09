export default function FooterMahasiswa() {
    return (
        <footer className="bg-white border-top mt-auto">
            <div className="container py-3 text-center">
                <small className="text-muted">
                    © {new Date().getFullYear()} LMS FKIP — Fakultas Keguruan dan Ilmu Pendidikan
                </small>
            </div>
        </footer>
    );
}
