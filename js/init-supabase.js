// js/init-supabase.js
// File ini HARUS di-load di SEMUA halaman sebelum utils.js

console.log('=== init-supabase.js ===');

(function() {
    'use strict';
    
    function initSupabase() {
        // Cek apakah CONFIG ada
        if (typeof CONFIG === 'undefined') {
            console.error('ERROR: CONFIG tidak ditemukan! Pastikan config.js sudah di-load.');
            return false;
        }
        
        // Cek apakah Supabase SDK ada
        if (typeof window.supabase === 'undefined') {
            console.error('ERROR: Supabase SDK tidak ditemukan! Cek CDN.');
            return false;
        }
        
        // Cek apakah sudah ada client
        if (window.supabaseClient) {
            console.log('✅ Supabase client sudah ada.');
            return true;
        }
        
        try {
            console.log('Membuat Supabase client...');
            console.log('URL:', CONFIG.SUPABASE_URL);
            
            window.supabaseClient = window.supabase.createClient(
                CONFIG.SUPABASE_URL,
                CONFIG.SUPABASE_KEY
            );
            
            console.log('✅ Supabase client berhasil dibuat!');
            return true;
        } catch (e) {
            console.error('ERROR: Gagal membuat Supabase client:', e.message);
            return false;
        }
    }
    
    // Langsung inisialisasi (SEBELUM script lain jalan)
    initSupabase();
    
    // Export function untuk digunakan nanti
    window.initSupabase = initSupabase;
    
})();

console.log('=== init-supabase.js selesai ===');