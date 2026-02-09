-- Drastic reset of Kelas and its related tables
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `presensis`;
DROP TABLE IF EXISTS `simpan_tugas`;
DROP TABLE IF EXISTS `tugas`;
DROP TABLE IF EXISTS `materi`;
DROP TABLE IF EXISTS `kelas_mahasiswa`;
DROP TABLE IF EXISTS `kelas`;

CREATE TABLE `kelas` (
    `id_kelas` INT(11) NOT NULL AUTO_INCREMENT,
    `nama_kelas` VARCHAR(100) NOT NULL,
    `kode_mata_kuliah` VARCHAR(50),
    `nama_mata_kuliah` VARCHAR(255),
    `prodi` VARCHAR(100),
    `angkatan` VARCHAR(10),
    `id_dosen` INT(11),
    `id_kelas_mahasiswa` VARCHAR(50),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id_kelas`),
    FOREIGN KEY (`id_dosen`) REFERENCES `dosen`(`id_dosen`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Recreate dependent with new FK if needed, but for now we just need Kelas to work.

SET FOREIGN_KEY_CHECKS = 1;
