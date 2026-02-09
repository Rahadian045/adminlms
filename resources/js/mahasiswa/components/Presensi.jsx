import React, { useRef, useState, useEffect, useCallback } from "react";
import * as faceDetection from "@tensorflow-models/face-detection";
import * as tf from "@tensorflow/tfjs";
import axios from "axios";
import Swal from "sweetalert2";

export default function Presensi() {
  const kelas = window.kelasData;
  const idKelas = window.idKelas;
  const kodeMatkul = window.kodeMatkul;
  const dosen = window.dosenData || [];
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);
  const detectionIntervalRef = useRef(null);
  
  const [status, setStatus] = useState("Siap Presensi");
  const [photo, setPhoto] = useState(null);
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [timeInfo, setTimeInfo] = useState(null);
  const [address, setAddress] = useState(null);
  
  const [step, setStep] = useState("idle"); // idle | camera | countdown | done
  const [countdown, setCountdown] = useState(5);
  
  const [faceMessage, setFaceMessage] = useState(null);
  const [faceScore, setFaceScore] = useState(null);
  const [faceMove, setFaceMove] = useState(null);
  const [isFaceValid, setIsFaceValid] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  
  const UTM_LOCATION = {
    lat: -7.1307,
    lng: 112.7233
  };

  // Load model wajah
  useEffect(() => {
    const loadModel = async () => {
      try {
        const model = faceDetection.SupportedModels.MediaPipeFaceDetector;
        detectorRef.current = await faceDetection.createDetector(model, {
          runtime: "tfjs",
          maxFaces: 1
        });
        console.log("Model wajah berhasil dimuat");
      } catch (error) {
        console.error("Gagal memuat model wajah:", error);
      }
    };
    
    loadModel();
    
    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Deteksi wajah
  const detectFace = useCallback(async () => {
    if (!detectorRef.current || !videoRef.current) return;
    
    const video = videoRef.current;
    if (!video.videoWidth || video.videoWidth === 0) return;
    
    try {
      const faces = await detectorRef.current.estimateFaces(video, { flipHorizontal: false });
      
      if (!faces || faces.length === 0) {
        setFaceMessage("Wajah tidak terdeteksi - pastikan wajah terlihat");
        setIsFaceValid(false);
        return;
      }
      
      const face = faces[0];
      const box = face.box;
      const videoWidth = video.videoWidth;
      const faceRatio = box.width / videoWidth;
      
      console.log("Face ratio:", faceRatio);
      
      if (faceRatio < 0.12) {
        setFaceMessage("Wajah terlalu jauh - mohon mendekat");
        setFaceScore(Math.round(faceRatio * 100));
        setIsFaceValid(false);
        return;
      }
      
      if (faceRatio > 0.50) {
        setFaceMessage("Wajah terlalu dekat - mundur sedikit");
        setFaceScore(Math.round(faceRatio * 100));
        setIsFaceValid(false);
        return;
      }
      
      const calculatedScore = Math.min(100, Math.round(faceRatio * 180));
      setFaceMessage(`Wajah terdeteksi dengan baik (${calculatedScore}%)`);
      setFaceScore(calculatedScore);
      setIsFaceValid(true);
      setFaceMove("Normal");
      
    } catch (error) {
      console.error("Error deteksi wajah:", error);
    }
  }, []);

  // Mulai kamera
  const startCamera = async () => {
    try {
      // Hentikan kamera sebelumnya jika ada
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      
      const constraints = {
        video: { 
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      videoRef.current.srcObject = stream;
      
      return new Promise((resolve) => {
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().then(resolve).catch(resolve);
        };
      });
      
    } catch (error) {
      console.error("Camera error:", error);
      Swal.fire({
        icon: "error",
        title: "Kamera Tidak Dapat Diakses",
        text: "Pastikan kamera diizinkan dan tidak sedang digunakan aplikasi lain"
      });
      setStep("idle");
      setStatus("Gagal mengakses kamera");
    }
  };

  // Capture foto
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video || !canvas || video.videoWidth === 0) {
      console.error("Video tidak siap untuk capture");
      return null;
    }
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const photoData = canvas.toDataURL("image/jpeg", 0.85);
    setPhoto(photoData);
    
    return photoData;
  };

  // Reset presensi
  const resetPresensi = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    
    setStep("idle");
    setStatus("Siap Presensi");
    setPhoto(null);
    setLocation(null);
    setDistance(null);
    setTimeInfo(null);
    setAddress(null);
    setFaceMessage(null);
    setFaceScore(null);
    setFaceMove(null);
    setIsFaceValid(false);
    setCountdown(5);
    setShowTutorial(true);
  };

  // Ambil lokasi
  const getLocation = () => {
    if (!navigator.geolocation) {
      Swal.fire("Error", "Browser tidak mendukung lokasi", "error");
      return;
    }
    
    setStatus("Mengambil lokasi GPS...");
    
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocation({ latitude, longitude });
        
        const jarak = hitungJarak(latitude, longitude, UTM_LOCATION.lat, UTM_LOCATION.lng);
        setDistance(jarak.toFixed(2));
        
        const now = new Date();
        setTimeInfo({
          jam: now.toLocaleTimeString("id-ID"),
          tanggal: now.toISOString().slice(0, 10),
        });
        
        setStatus("Mengambil alamat...");
        await getAddressFromCoords(latitude, longitude);
        
        setStep("done");
        setStatus("Presensi berhasil (belum disimpan)");
      },
      (error) => {
        console.error("Error lokasi:", error);
        Swal.fire({
          icon: "warning",
          title: "Akses Lokasi Ditolak",
          text: "Presensi wajib mengaktifkan lokasi. Izinkan akses lokasi di browser Anda.",
          confirmButtonText: "Coba Lagi",
          cancelButtonText: "Batalkan"
        }).then((result) => {
          if (result.isConfirmed) {
            getLocation();
          } else {
            setLocation({ latitude: 0, longitude: 0 });
            setDistance("0");
            setTimeInfo({
              jam: new Date().toLocaleTimeString("id-ID"),
              tanggal: new Date().toISOString().slice(0, 10),
            });
            setAddress({
              desa: "Lokasi tidak tersedia",
              kecamatan: "-",
              kabupaten: "-"
            });
            setStep("done");
          }
        });
      },
      { 
        enableHighAccuracy: true,
        timeout: 10000
      }
    );
  };

  // Hitung jarak
  const hitungJarak = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(deg2rad(lat1)) *
      Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) ** 2;
    
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const deg2rad = deg => deg * (Math.PI / 180);

  // Ambil alamat
  const getAddressFromCoords = async (lat, lng) => {
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse`,
        {
          params: {
            lat,
            lon: lng,
            format: "json",
          }
        }
      );
      
      const addr = res.data.address;
      
      setAddress({
        desa: addr.village || addr.suburb || "-",
        kecamatan: addr.county || "-",
        kabupaten: addr.city || addr.state || "-"
      });
    } catch (err) {
      console.error("Gagal ambil alamat", err);
      setAddress({
        desa: "Alamat tidak tersedia",
        kecamatan: "-",
        kabupaten: "-"
      });
    }
  };

  // Flow presensi utama
  const handlePresensi = async () => {
    setStatus("Mengaktifkan kamera...");
    setStep("camera");
    
    await startCamera();
    
    // Tunggu video siap
    await new Promise(resolve => {
      if (videoRef.current.readyState >= 2) {
        resolve();
      } else {
        videoRef.current.onloadeddata = resolve;
      }
    });
    
    // Mulai deteksi wajah
    detectionIntervalRef.current = setInterval(detectFace, 600);
    
    // Sembunyikan tutorial setelah 3 detik
    setTimeout(() => {
      setShowTutorial(false);
    }, 3000);
    
    // Mulai countdown setelah 2 detik
    setTimeout(() => {
      setStep("countdown");
      let time = 5;
      setCountdown(time);
      
      const countdownInterval = setInterval(() => {
        time--;
        setCountdown(time);
        
        if (time > 0) {
          setStatus(`Tahan posisi... ${time} detik`);
        }
        
        if (time === 0) {
          clearInterval(countdownInterval);
          clearInterval(detectionIntervalRef.current);
          
          setStatus("Mengambil foto...");
          const capturedPhoto = capturePhoto();
          
          if (capturedPhoto) {
            setStatus("Mengambil lokasi...");
            getLocation();
          } else {
            setStep("camera");
            setStatus("Gagal mengambil foto");
          }
        }
      }, 1000);
    }, 2000);
  };

  // Submit presensi
  const submitPresensi = async () => {
    try {
      setStatus("Menyimpan data...");
      
      await axios.post("/mahasiswa/presensi/submit", {
        kode_matkul: kodeMatkul,
        id_kelas: idKelas,
        latitude: location?.latitude || 0,
        longitude: location?.longitude || 0,
        jarak_km: distance || "0",
        desa: address?.desa || "-",
        kecamatan: address?.kecamatan || "-",
        kabupaten: address?.kecamatan || "-",
        jam: timeInfo?.jam || new Date().toLocaleTimeString("id-ID"),
        tanggal: timeInfo?.tanggal || new Date().toISOString().slice(0, 10),
        face_status: faceMessage || "Tidak ada deteksi wajah",
        face_score: faceScore || 0,
        face_motion: faceMove || "Tidak terdeteksi",
        foto: photo
      });
      
      Swal.fire({
        icon: "success",
        title: "Presensi Berhasil",
        text: "Data presensi berhasil disimpan",
        confirmButtonText: "Kembali ke Mata Kuliah",
        confirmButtonColor: "#7b2cbf"
      }).then(() => {
        window.location.href = "/mahasiswa/mata-kuliah";
      });
      
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Presensi Gagal",
        text: error.response?.data?.message || "Terjadi kesalahan saat menyimpan"
      });
      setStep("done");
    }
  };

  return (
    <section className="mk-section">
      <div className="container">
        
        {/* INFO KELAS */}
        {kelas && (
          <div className="mb-4">
            <div className="mk-card mb-3">
              <p><strong>Program Studi:</strong> {kelas.prodi}</p>
              <p><strong>Mata Kuliah:</strong> {kelas.nama_mata_kuliah}</p>
              <p><strong>Kode Mata Kuliah:</strong> {kelas.kode_mata_kuliah}</p>
              <p><strong>Dosen:</strong> {kelas.dosen?.nama}</p>
            </div>
          </div>
        )}
        
        <div className="text-center mb-4">
          <h3 className="fw-bold text-purple">Presensi Perkuliahan</h3>
          <p className="text-muted mb-0">{status}</p>
        </div>
        
        {/* CAMERA BOX */}
        <div className="mk-card text-center mb-4 camera-box">
          
          {step === "idle" && (
            <div className="idle-placeholder w-100">
              <div className="pulse-circle"></div>
              <h5 className="mt-3 fw-semibold text-purple">Siap Presensi</h5>
              <p className="text-muted">
                Pastikan wajah terlihat jelas dan berada di area kampus
              </p>
            </div>
          )}
          
          {(step === "camera" || step === "countdown") && (
            <div className="position-relative w-100">
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline
                className="d-block mx-auto"
              />
              <canvas ref={canvasRef} className="d-none" />
              
              {/* TUTORIAL OVERLAY */}
              {(step === "camera" && showTutorial) && (
                <div className="tutorial-overlay">
                  <div className="face-frame"></div>
                  <p className="mt-3">Arahkan wajah ke dalam bingkai</p>
                </div>
              )}
              
              {step === "countdown" && (
                <div className="tutorial-overlay">
                  <div className="countdown-circle">{countdown}</div>
                  <p className="mt-3">Tahan posisi</p>
                </div>
              )}
              
              {/* PESAN WAJAH */}
              {faceMessage && (
                <div className="mt-3">
                  <p className={`fw-semibold mb-0 ${isFaceValid ? "text-success" : "text-warning"}`}>
                    {faceMessage}
                  </p>
                </div>
              )}
            </div>
          )}
          
          {step === "done" && !photo && (
            <div className="idle-placeholder w-100">
              <div className="text-danger mb-3">
                <i className="fas fa-exclamation-triangle fa-3x"></i>
              </div>
              <h5 className="fw-semibold">Gagal Mengambil Foto</h5>
            </div>
          )}
        </div>
        
        {/* PREVIEW FOTO */}
        {photo && (
          <div className="text-center mb-4">
            <p className="text-muted mb-2">Pratinjau foto:</p>
            <img src={photo} alt="Foto presensi" className="photo-preview d-block mx-auto" />
          </div>
        )}
        
        {/* HASIL LOKASI & WAJAH */}
        {address && (
          <div className="mk-card mb-4">
            <h5 className="fw-bold text-purple mb-3">Hasil Presensi</h5>
            
            <div className="row">
              <div className="col-md-6 mb-3">
                <p className="mb-1"><strong>Lokasi Presensi:</strong></p>
                <p className="mb-0">
                  {address.desa}, {address.kecamatan}<br />
                  {address.kabupaten}
                </p>
              </div>
              
              <div className="col-md-6 mb-3">
                <p className="mb-1"><strong>Waktu Presensi:</strong></p>
                <p className="mb-0">{timeInfo?.jam} | {timeInfo?.tanggal}</p>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6 mb-3">
                <p className="mb-1"><strong>Jarak Dengan Kampus UTM:</strong></p>
                <p className="mb-0">{distance} KM</p>
              </div>
              
              <div className="col-md-6 mb-3">
                <p className="mb-1"><strong>Status Wajah:</strong></p>
                <p className={`mb-0 ${isFaceValid ? "text-success" : "text-warning"}`}>
                  {faceMessage || "Tidak ada data wajah"}
                </p>
              </div>
            </div>
            
            {(faceScore !== null || faceMove) && (
              <div className="row">
                {faceScore !== null && (
                  <div className="col-md-6">
                    <p className="mb-1"><strong>Kejelasan Wajah:</strong></p>
                    <p className="mb-0">{faceScore}%</p>
                  </div>
                )}
                
                {faceMove && (
                  <div className="col-md-6">
                    <p className="mb-1"><strong>Gerak Wajah:</strong></p>
                    <p className="mb-0">{faceMove}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        
        {/* TOMBOL AKSI */}
        <div className="text-center mb-4">
          {step === "done" ? (
            <div className="d-flex flex-column flex-md-row justify-content-center gap-3">
              <button
                onClick={submitPresensi}
                disabled={!photo}
                className="btn btn-primary px-5 rounded-pill"
              >
                <i className="fas fa-save me-2"></i> Simpan Presensi
              </button>
              
              <button
                onClick={resetPresensi}
                className="btn btn-outline-purple px-5 rounded-pill"
              >
                <i className="fas fa-redo me-2"></i> Mulai Ulang Presensi
              </button>
            </div>
          ) : (
            <button
              onClick={handlePresensi}
              disabled={step !== "idle"}
              className="btn btn-purple px-5 rounded-pill"
            >
              {step === "idle" ? (
                <>
                  <i className="fas fa-camera me-2"></i> Mulai Presensi
                </>
              ) : (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  {step === "countdown" ? `Proses... ${countdown}s` : "Menyiapkan kamera..."}
                </>
              )}
            </button>
          )}
          
          {/* PESAN PERINGATAN */}
          {step === "done" && !isFaceValid && (
            <div className="mt-3">
              <div className="alert alert-warning alert-dismissible fade show" role="alert">
                <i className="fas fa-exclamation-triangle me-2"></i>
                Wajah tidak optimal, tetapi Anda tetap bisa menyimpan presensi. 
                Jika ingin hasil lebih baik, klik "Mulai Ulang Presensi".
                <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
              </div>
            </div>
          )}
        </div>
        
        {/* PETUNJUK */}
        <div className="mk-card">
          <h6 className="fw-bold text-purple mb-3">
            <i className="fas fa-info-circle me-2"></i> Petunjuk Presensi
          </h6>
          <div className="row">
            <div className="col-md-6">
              <ul className="list-unstyled mb-0">
                <li className="mb-2"><i className="fas fa-check-circle text-success me-2"></i> Pastikan wajah terlihat jelas</li>
                <li className="mb-2"><i className="fas fa-check-circle text-success me-2"></i> Jarak ideal: 30-50 cm dari kamera</li>
                <li><i className="fas fa-check-circle text-success me-2"></i> Pencahayaan cukup</li>
              </ul>
            </div>
            <div className="col-md-6">
              <ul className="list-unstyled mb-0">
                <li className="mb-2"><i className="fas fa-check-circle text-success me-2"></i> Izinkan akses kamera</li>
                <li className="mb-2"><i className="fas fa-check-circle text-success me-2"></i> Izinkan akses lokasi</li>
                <li><i className="fas fa-check-circle text-success me-2"></i> Tahan posisi saat countdown</li>
              </ul>
            </div>
          </div>
        </div>
        
      </div>
    </section>
  );
}