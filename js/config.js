// js/config.js - Semua konfigurasi di satu tempat
const CONFIG = {
    // Supabase
    SUPABASE_URL: 'https://ykkliziwmcgopjrfgjua.supabase.co',        // GANTI dengan punya kamu
    SUPABASE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlra2xpeml3bWNnb3BqcmZnanVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1ODM4MzAsImV4cCI6MjA5NDE1OTgzMH0.nKCe-BgezXRjA1vDsyxADe1Xb_mi01A5Hi2XpjWOzaQ',                     // GANTI dengan anon key
    
    // Supabase Storage Buckets (nanti dibuat di step berikutnya)
    STORAGE_BUCKETS: {
        MATERI_AUDIO: 'materi-audio',    // Untuk voice note guru di materi
        MATERI_GAMBAR: 'materi-gambar',   // Untuk gambar di materi
        MATERI_DOKUMEN: 'materi-dokumen', // Untuk file PDF/Docx
        JAWABAN_SISWA: 'jawaban-siswa',   // Untuk rekaman/upload siswa
        UJIAN_MEDIA: 'ujian-media'        // Untuk gambar/audio di soal ujian
    },
    
    // App
    APP_NAME: 'PAI SMP - Belajar Islam',
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_AUDIO: ['audio/webm', 'audio/mp3', 'audio/wav', 'audio/ogg'],
    ALLOWED_IMAGE: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    ALLOWED_VIDEO: ['video/mp4', 'video/webm'],
    ALLOWED_DOC: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
};
