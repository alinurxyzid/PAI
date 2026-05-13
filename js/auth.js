// js/auth.js - Versi Final (FIXED)
console.log('=== auth.js dimulai ===');

(function() {
    'use strict';
    
    // Inisialisasi SETELAH SEMUA LOAD
    function initSupabase() {
        console.log('Inisialisasi Supabase...');
        console.log('CONFIG.SUPABASE_URL:', CONFIG.SUPABASE_URL);
        
        if (typeof window.supabase === 'undefined') {
            console.error('Supabase SDK tidak ditemukan! Cek CDN.');
            return false;
        }
        
        try {
            window.supabaseClient = window.supabase.createClient(
                CONFIG.SUPABASE_URL, 
                CONFIG.SUPABASE_KEY
            );
            console.log('✅ Supabase client siap!');
            return true;
        } catch (e) {
            console.error('Gagal inisialisasi Supabase:', e);
            return false;
        }
    }
    
    // Inisialisasi saat DOM siap
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            if (initSupabase()) {
                checkSession();
            }
        });
    } else {
        // DOM sudah siap
        if (initSupabase()) {
            checkSession();
        }
    }
    
    // Cek session
    async function checkSession() {
        try {
            const { data: { session } } = await window.supabaseClient.auth.getSession();
            if (session) {
                window.currentUser = session.user;
                window.userRole = session.user.user_metadata?.role || 'siswa';
                console.log('Ada session:', window.userRole);
                redirectByRole();
            } else {
                console.log('Belum login');
            }
        } catch (e) {
            console.log('Belum login:', e.message);
        }
    }
    
    // === FUNGSI GLOBAL ===
    
    window.handleLogin = async function(event) {
        event.preventDefault();
        
        var email = document.getElementById('email').value.trim();
        var password = document.getElementById('password').value;
        
        console.log('Login:', email);
        
        if (!email || !password) {
            Swal.fire({
                icon: 'warning',
                title: 'Peringatan',
                text: 'Email dan password harus diisi!'
            });
            return false;
        }
        
        try {
            var { data, error } = await window.supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });
            
            if (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Login Gagal',
                    text: error.message
                });
                return false;
            }
            
            // Ambil role dari profiles
            var { data: profile } = await window.supabaseClient
                .from('profiles')
                .select('role')
                .eq('id', data.user.id)
                .single();
            
            window.userRole = profile?.role || data.user.user_metadata?.role || 'siswa';
            console.log('Login sukses, role:', window.userRole);
            
            await Swal.fire({
                icon: 'success',
                title: 'Login Berhasil',
                text: 'Selamat datang kembali!',
                timer: 1500,
                showConfirmButton: false
            });
            redirectByRole();
            
        } catch (e) {
            console.error(e);
            Swal.fire('Error', e.message, 'error');
        }
        
        return false;
    };
    
    window.switchTab = function(role) {
        console.log('Switch ke:', role);
        window.userRole = role;
        
        var tabSiswa = document.getElementById('tabSiswa');
        var tabGuru = document.getElementById('tabGuru');
        
        if (tabSiswa && tabGuru) {
            if (role === 'siswa') {
                tabSiswa.classList.add('active');
                tabGuru.classList.remove('active');
            } else {
                tabGuru.classList.add('active');
                tabSiswa.classList.remove('active');
            }
        }
    };
    
    window.showRegister = function() {
        Swal.fire({
            icon: 'info',
            title: 'Pendaftaran',
            text: 'Hubungi admin sekolah untuk mendapatkan akun pendaftaran.'
        });
    };
    
    window.logout = async function() {
        const result = await Swal.fire({
            title: 'Keluar?',
            text: "Apakah Anda yakin ingin mengakhiri sesi ini?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya, Keluar',
            cancelButtonText: 'Batal'
        });

        if (result.isConfirmed) {
            await window.supabaseClient.auth.signOut();
            window.location.href = '../index.html';
        }
    };
    
    function redirectByRole() {
        if (window.userRole === 'guru') {
            window.location.href = 'guru/dashboard.html';
        } else {
            window.location.href = 'siswa/dashboard.html';
        }
    }
    
    console.log('=== auth.js selesai ===');
})();