// js/utils.js - Versi Final (FIXED)
console.log('=== utils.js loaded ===');

var Utils = {
    formatDate: function(date) {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    },
    
    generateFileName: function(prefix, ext) {
        return prefix + '-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6) + '.' + ext;
    },
    
    renderVoiceNote: function(url, duration) {
        if (!url) return '<p style="color:var(--gray-500);">Tidak ada rekaman</p>';
        const totalMin = Math.floor(duration / 60);
        const totalSec = duration % 60;
        const totalTimeStr = String(totalMin).padStart(2, '0') + ':' + String(totalSec).padStart(2, '0');
        
        return `
            <div class="whatsapp-voice-note" style="display:inline-flex;align-items:center;gap:12px;background:#DCF8C6;padding:12px 18px;border-radius:24px;max-width:320px;font-family:'Plus Jakarta Sans',sans-serif;margin:10px 0;box-shadow:0 2px 4px rgba(0,0,0,0.08);border:1px solid #C5E1A5;user-select:none;">
                <button onclick="var a=this.nextElementSibling;if(a.paused){a.play();}else{a.pause();}" style="width:38px;height:38px;border-radius:50%;border:none;background:#075E54;color:white;cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all 0.2s;">▶</button>
                <audio src="${url}" style="display:none;" 
                    onplay="this.previousElementSibling.textContent='⏸';this.previousElementSibling.style.background='#128C7E';" 
                    onpause="this.previousElementSibling.textContent='▶';this.previousElementSibling.style.background='#075E54';" 
                    onended="this.previousElementSibling.textContent='▶';this.currentTime=0;"
                    ontimeupdate="var t=this.parentElement.querySelector('.vn-timer'); var c=Math.floor(this.currentTime); var m=Math.floor(c/60); var s=c%60; t.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');"></audio>
                <div style="flex:1;min-width:110px;">
                    <div style="display:flex;align-items:center;gap:3px;height:24px;">
                        ${Array.from({length:18}, () => `<div style="width:3px;background:#075E54;border-radius:2px;height:${Math.floor(Math.random()*16)+6}px;opacity:0.6;"></div>`).join('')}
                    </div>
                </div>
                <span style="font-size:12px;color:#075E54;white-space:nowrap;font-weight:700;font-family:monospace;">
                    <span class="vn-timer">00:00</span> / ${totalTimeStr}
                </span>
            </div>
        `;
    },

    showAlert: function(msg, type) {
        type = type || 'info';
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer)
                toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
        });

        Toast.fire({
            icon: type,
            title: msg
        });
    },
    
    // ✅ FUNGSI GET CLIENT - DENGAN FALLBACK
    getClient: function() {
        // Coba dari window
        if (window.supabaseClient) {
            return window.supabaseClient;
        }
        
        // Coba dari global supabase
        if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
            console.log('Membuat client baru dari window.supabase');
            window.supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);
            return window.supabaseClient;
        }
        
        console.error('ERROR: Supabase client tidak tersedia!');
        console.error('CONFIG:', CONFIG);
        return null;
    },
    
    uploadBlob: async function(blob, bucket, folder) {
        var client = Utils.getClient();
        
        // ✅ DEBUG: Cek client
        if (!client) {
            console.error('ERROR: client is null/undefined');
            Utils.showAlert('Error: Koneksi database tidak tersedia', 'error');
            return { success: false, error: 'Client not available' };
        }
        
        console.log('Upload blob ke bucket:', bucket, 'size:', blob.size);
        
        try {
            var ext = blob.type.split('/')[1] || 'webm';
            var name = (folder ? folder + '/' : '') + Utils.generateFileName('rec', ext);
            
            console.log('Nama file:', name);
            
            var result = await client.storage.from(bucket).upload(name, blob, {
                contentType: blob.type,
                upsert: false
            });
            
            if (result.error) {
                console.error('Upload error:', result.error);
                throw result.error;
            }
            
            console.log('Upload sukses, ambil URL publik...');
            
            var urlResult = client.storage.from(bucket).getPublicUrl(result.data.path);
            console.log('URL publik:', urlResult.data.publicUrl);
            
            return { success: true, url: urlResult.data.publicUrl, path: result.data.path };
            
        } catch (e) {
            console.error('Upload gagal:', e);
            Utils.showAlert('Upload gagal: ' + (e.message || e), 'error');
            return { success: false, error: e.message };
        }
    },
    
    uploadFile: async function(file, bucket, folder) {
        var client = Utils.getClient();
        
        if (!client) {
            console.error('ERROR: client is null/undefined');
            Utils.showAlert('Error: Koneksi database tidak tersedia', 'error');
            return { success: false, error: 'Client not available' };
        }
        
        console.log('Upload file ke bucket:', bucket, 'size:', file.size);
        
        try {
            var ext = file.name.split('.').pop() || 'bin';
            var name = (folder ? folder + '/' : '') + Utils.generateFileName('file', ext);
            
            console.log('Nama file:', name);
            
            var result = await client.storage.from(bucket).upload(name, file, {
                upsert: false
            });
            
            if (result.error) throw result.error;
            
            var urlResult = client.storage.from(bucket).getPublicUrl(result.data.path);
            console.log('Upload sukses:', urlResult.data.publicUrl);
            
            return { success: true, url: urlResult.data.publicUrl, path: result.data.path };
            
        } catch (e) {
            console.error('Upload gagal:', e);
            Utils.showAlert('Upload gagal: ' + (e.message || e), 'error');
            return { success: false, error: e.message };
        }
    },
    
    extractYouTubeId: function(url) {
        if (!url) return null;
        var match = url.match(/(?:youtu\.be\/|v\/|embed\/|watch\?v=)([^#\&\?]{11})/);
        return match ? match[1] : null;
    }
};

console.log('Utils siap, getClient:', typeof Utils.getClient);