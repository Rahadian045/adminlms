-- Mahasiswa table (Synced with User Image structure)
-- Columns: id, name, email, nim, id_kelas_mahasiswa, foto, email_verified_at, password, verification_token, verification_token_expires_at, remember_token, created_at, updated_at

DROP TABLE IF EXISTS mahasiswa;
CREATE TABLE mahasiswa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    nim VARCHAR(50) UNIQUE NOT NULL,
    id_kelas_mahasiswa INT,
    foto VARCHAR(255) DEFAULT 'default_mahasiswa.png',
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    verification_token VARCHAR(255),
    verification_token_expires_at TIMESTAMP NULL,
    remember_token VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_kelas_mahasiswa) REFERENCES classes(id) ON DELETE SET NULL
);
