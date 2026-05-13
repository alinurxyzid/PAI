// js/editor.js - Rich Content Editor (FIXED)
console.log('=== editor.js loaded ===');

class RichContentEditor {
    constructor(editorId, options = {}) {
        this.editorId = editorId;
        this.editor = document.getElementById(editorId);
        this.recorder = null;
        this.audioStream = null;
        this.isRecording = false;
        this.recordingStartTime = null;
        this.timerInterval = null;
        this.waveformAnimationId = null;
        this.waveformBarElements = [];
        this.bucketName = options.bucketName || CONFIG.STORAGE_BUCKETS.MATERI_AUDIO;
        
        if (this.editor) {
            this.init();
            this.initImageResizer();
        }
    }
    
    init() {
        this.editor.contentEditable = true;
        this.editor.style.cssText = `
            min-height: 300px;
            border: 2px solid #e0e0e0;
            border-radius: 0 0 12px 12px;
            padding: 20px;
            outline: none;
            font-size: 16px;
            line-height: 1.8;
            font-family: 'Plus Jakarta Sans', sans-serif;
        `;
        
        this.createToolbar();
        this.createRecordingUI();
    }
    
    createToolbar() {
        const toolbar = document.createElement('div');
        toolbar.className = 'editor-toolbar';
        toolbar.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            padding: 12px;
            background: #f8f9fa;
            border: 2px solid #e0e0e0;
            border-bottom: none;
            border-radius: 12px 12px 0 0;
            align-items: center;
        `;
        
        const group1 = this.createButtonGroup([
            { icon: 'bold', title: 'Bold', command: 'bold' },
            { icon: 'italic', title: 'Italic', command: 'italic' },
            { icon: 'underline', title: 'Underline', command: 'underline' },
        ]);
        
        const group2 = this.createButtonGroup([
            { icon: 'heading1', title: 'Heading 1', command: 'formatBlock', value: 'h1' },
            { icon: 'heading2', title: 'Heading 2', command: 'formatBlock', value: 'h2' },
            { icon: 'heading3', title: 'Heading 3', command: 'formatBlock', value: 'h3' },
            { icon: 'paragraph', title: 'Paragraph', command: 'formatBlock', value: 'p' },
        ]);
        
        const group3 = this.createButtonGroup([
            { icon: '⫷', title: 'Rata Kiri', command: 'justifyLeft' },
            { icon: '⫿', title: 'Rata Tengah', command: 'justifyCenter' },
            { icon: '⫸', title: 'Rata Kanan', command: 'justifyRight' },
            { icon: '≡', title: 'Rata Kiri Kanan', command: 'justifyFull' },
        ]);
        
        const group4 = this.createButtonGroup([
            { icon: '🖼️', title: 'Tambah Gambar', action: () => this.insertImage() },
            { icon: '🎙️', title: 'Rekam Voice Note', action: () => this.toggleRecording() },
            { icon: '▶️', title: 'Tambah Video YouTube', action: () => this.insertYouTube() },
            { icon: '📄', title: 'Upload Dokumen (PDF/Word)', action: () => this.insertDocument() },
        ]);
        
        const group5 = this.createButtonGroup([
            { icon: '☾', title: 'Teks Arab', action: () => this.insertArabicTemplate() },
        ]);
        
        toolbar.appendChild(group1);
        toolbar.appendChild(this.createSeparator());
        toolbar.appendChild(group2);
        toolbar.appendChild(this.createSeparator());
        toolbar.appendChild(group3);
        toolbar.appendChild(this.createSeparator());
        toolbar.appendChild(group4);
        toolbar.appendChild(this.createSeparator());
        toolbar.appendChild(group5);
        
        this.editor.parentNode.insertBefore(toolbar, this.editor);
    }
    
    initImageResizer() {
        // Global listener untuk mendeteksi drag pada handle resize
        document.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('resize-handle')) {
                this.startResizing(e);
            }
        });
    }

    startResizing(e) {
        const handle = e.target;
        const container = handle.parentElement;
        const img = container.querySelector('img');
        if (!img) return;

        const startX = e.clientX;
        const startWidth = img.offsetWidth;

        const doResize = (moveEvent) => {
            const diff = moveEvent.clientX - startX;
            const newWidth = startWidth + diff;
            if (newWidth > 50) { // Lebar minimum 50px
                img.style.width = newWidth + 'px';
                img.style.height = 'auto'; // Jaga aspect ratio
            }
        };

        const stopResize = () => {
            document.removeEventListener('mousemove', doResize);
            document.removeEventListener('mouseup', stopResize);
        };

        document.addEventListener('mousemove', doResize);
        document.addEventListener('mouseup', stopResize);
    }

    wrapMedia(html, isImage = false) {
        const handle = isImage ? `<div class="resize-handle" style="position:absolute; bottom:5px; right:5px; width:12px; height:12px; background:#4F46E5; cursor:nwse-resize; border-radius:2px; z-index:5; border: 2px solid white;"></div>` : '';
        return `
            <div class="media-block" contenteditable="false" style="position:relative; margin: 15px 0; display: block; width: fit-content; max-width: 100%; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px; background: #f8fafc; text-align: center; vertical-align: bottom;">
                ${html}
                <div class="media-align-controls" style="position:absolute; top:-10px; left:10px; display:flex; gap:2px; z-index:10; background:white; border:1px solid #ddd; border-radius:4px; padding:2px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <button onclick="const p=this.closest('.media-block'); p.style.marginLeft='0'; p.style.marginRight='auto';" title="Rata Kiri" style="border:none; background:none; cursor:pointer; padding:2px 4px; font-size:12px;">⫷</button>
                    <button onclick="const p=this.closest('.media-block'); p.style.marginLeft='auto'; p.style.marginRight='auto';" title="Rata Tengah" style="border:none; background:none; cursor:pointer; padding:2px 4px; font-size:12px;">⫿</button>
                    <button onclick="const p=this.closest('.media-block'); p.style.marginLeft='auto'; p.style.marginRight='0';" title="Rata Kanan" style="border:none; background:none; cursor:pointer; padding:2px 4px; font-size:12px;">⫸</button>
                </div>
                <button onclick="this.parentElement.remove()" style="position:absolute; top:-10px; right:-10px; background:#ef4444; color:white; border:none; border-radius:50%; width:26px; height:26px; cursor:pointer; z-index:10; font-weight:bold; display:flex; align-items:center; justify-content:center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">✕</button>
                ${handle}
            </div>
            <p><br></p>
        `;
    }

    createButtonGroup(buttons) {
        const group = document.createElement('div');
        group.style.cssText = 'display: flex; gap: 3px;';
        
        buttons.forEach(btn => {
            const button = document.createElement('button');
            button.type = 'button';
            // Tambahkan pengecekan aman jika Icons tidak tersedia
            const iconContent = (typeof Icons !== 'undefined' && Icons[btn.icon]) ? Icons[btn.icon] : btn.icon;
            button.innerHTML = iconContent;
            button.title = btn.title;
            button.style.cssText = `
                padding: 8px 12px;
                border: 1px solid #ddd;
                background: white;
                border-radius: 6px;
                cursor: pointer;
                font-size: 13px;
                font-weight: 600;
                color: #333;
                font-family: 'Plus Jakarta Sans', sans-serif;
            `;
            
            button.onmouseover = () => button.style.background = '#e9ecef';
            button.onmouseout = () => button.style.background = 'white';
            
            if (btn.command) {
                button.onclick = (e) => {
                    e.preventDefault();
                    document.execCommand(btn.command, false, btn.value || null);
                    this.editor.focus();
                };
            } else if (btn.action) {
                button.onclick = (e) => {
                    e.preventDefault();
                    btn.action();
                };
            }
            
            group.appendChild(button);
        });
        
        return group;
    }
    
    createSeparator() {
        const sep = document.createElement('div');
        sep.style.cssText = 'width: 1px; height: 24px; background: #ddd; margin: 0 4px;';
        return sep;
    }
    
    createRecordingUI() {
        this.recordingUI = document.createElement('div');
        this.recordingUI.style.cssText = `
            display: none;
            align-items: center;
            gap: 15px;
            padding: 12px 20px;
            background: #fef2f2;
            border: 2px solid #fee2e2;
            border-top: none;
            border-radius: 0 0 12px 12px;
            animation: slideDown 0.3s ease;
        `;
        
        const recIcon = document.createElement('div');
        recIcon.style.cssText = 'color:#ef4444; font-size:12px; font-weight:800; display:flex; align-items:center; gap:5px;';
        recIcon.innerHTML = '<span style="width:10px; height:10px; background:#ef4444; border-radius:50%; animation: pulse 1s infinite;"></span> REC';
        this.recordingUI.appendChild(recIcon);
        
        this.waveformBars = document.createElement('div');
        this.waveformBars.style.cssText = 'display:flex; align-items:center; gap:3px; height:30px; flex:1;';
        
        this.waveformBarElements = [];
        for (let i = 0; i < 25; i++) {
            const bar = document.createElement('div');
            bar.style.cssText = 'width:3px;height:6px;background:#ef4444;border-radius:2px;flex-shrink:0;opacity:0.6;';
            this.waveformBarElements.push(bar);
            this.waveformBars.appendChild(bar);
        }
        this.recordingUI.appendChild(this.waveformBars);
        
        this.timerDisplay = document.createElement('div');
        this.timerDisplay.style.cssText = 'font-family:monospace; font-size:16px; font-weight:700; color:#475569; min-width:50px;';
        this.timerDisplay.textContent = '00:00';
        this.recordingUI.appendChild(this.timerDisplay);
        
        const stopContainer = document.createElement('div');
        stopContainer.style.display = 'flex';
        stopContainer.style.gap = '8px';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.textContent = '✕';
        cancelBtn.style.cssText = 'width:32px; height:32px; border-radius:50%; border:none; background:#f1f5f9; cursor:pointer; font-weight:700;';
        cancelBtn.onclick = () => this.cancelRecording();

        this.stopBtn = document.createElement('button');
        this.stopBtn.type = 'button';
        this.stopBtn.innerHTML = '⏹';
        this.stopBtn.style.cssText = 'width:32px; height:32px; border-radius:50%; border:none; background:#ef4444; color:white; cursor:pointer; display:flex; align-items:center; justify-content:center;';
        this.stopBtn.onclick = () => this.stopRecording();

        stopContainer.appendChild(cancelBtn);
        stopContainer.appendChild(this.stopBtn);
        this.recordingUI.appendChild(stopContainer);
        
        this.editor.parentNode.insertBefore(this.recordingUI, this.editor.nextSibling);
    }
    
    // ✅ Animasi waveform (SEKARANG DI DALAM CLASS)
    animateWaveform() {
        if (!this.isRecording) return;
        
        this.waveformBarElements.forEach(bar => {
            const randomHeight = Math.floor(Math.random() * 36) + 4;
            bar.style.height = randomHeight + 'px';
        });
        
        this.waveformAnimationId = requestAnimationFrame(() => this.animateWaveform());
    }
    
    async toggleRecording() {
        if (this.isRecording) {
            await this.stopRecording();
        } else {
            await this.startRecording();
        }
    }
    
    async startRecording() {
        try {
            this.audioStream = await navigator.mediaDevices.getUserMedia({ 
                audio: { sampleRate: 44100, channelCount: 1 } 
            });
            
            this.recorder = new RecordRTC(this.audioStream, {
                type: 'audio',
                mimeType: 'audio/webm',
                sampleRate: 44100,
                desiredSampRate: 16000,
                recorderType: StereoAudioRecorder,
                numberOfAudioChannels: 1
            });
            
            this.recorder.startRecording();
            this.isRecording = true;
            this.recordingStartTime = Date.now();
            
            this.recordingUI.style.display = 'flex';
            
            // Timer real-time
            this.timerInterval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - this.recordingStartTime) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                this.timerDisplay.textContent = 
                    String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
            }, 200);
            
            // Animasi waveform
            this.animateWaveform();
            
            const recordBtn = document.querySelector('[title="Rekam Voice Note"]');
            if (recordBtn) {
                recordBtn.style.background = '#dc3545';
                recordBtn.style.color = '#ef4444';
                recordBtn.innerHTML = '⏺️';
            }
            
            Utils.showAlert('Merekam...', 'info');
            
        } catch (error) {
            console.error('Recording error:', error);
            Utils.showAlert('Gagal mengakses mikrofon!', 'error');
        }
    }
    
    async cancelRecording() {
        if (!this.recorder) return;
        
        if (this.timerInterval) clearInterval(this.timerInterval);
        if (this.waveformAnimationId) cancelAnimationFrame(this.waveformAnimationId);
        
        if (this.audioStream) {
            this.audioStream.getTracks().forEach(track => track.stop());
            this.audioStream = null;
        }
        
        this.recordingUI.style.display = 'none';
        this.isRecording = false;
        this.recorder = null;
        
        const recordBtn = document.querySelector('[title="Rekam Voice Note"]');
        if (recordBtn) { recordBtn.style.background = 'white'; recordBtn.style.color = '#333'; }
        Utils.showAlert('Rekaman dibatalkan', 'info');
    }

    async stopRecording() {
        if (!this.recorder) return;
        
        // Stop animasi & timer
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        if (this.waveformAnimationId) {
            cancelAnimationFrame(this.waveformAnimationId);
            this.waveformAnimationId = null;
        }
        
        const recorderRef = this.recorder;
        const startTime = this.recordingStartTime;
        
        // Reset waveform bars
        this.waveformBarElements.forEach(bar => {
            bar.style.height = '8px';
        });
        
        recorderRef.stopRecording(async () => {
            const blob = recorderRef.getBlob();
            const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
            
            if (this.audioStream) {
                this.audioStream.getTracks().forEach(track => track.stop());
                this.audioStream = null;
            }
            
            Utils.showAlert('Mengupload voice note...', 'info');
            const result = await Utils.uploadBlob(blob, this.bucketName, 'rekaman');
            
            if (result.success) {
                this.insertWhatsAppVoiceNote(result.url, duration);
                Utils.showAlert('Voice note berhasil!', 'success');
            }
            
            this.recordingUI.style.display = 'none';
            this.isRecording = false;
            this.recorder = null;
            this.recordingStartTime = null;
            
            const recordBtn = document.querySelector('[title="Rekam Voice Note"]');
            if (recordBtn) {
                recordBtn.style.background = 'white';
                recordBtn.style.color = '#333';
                recordBtn.innerHTML = '🎙️';
            }
        });
    }
    
    insertWhatsAppVoiceNote(audioUrl, duration) {
        const vn = Utils.renderVoiceNote(audioUrl, duration);
        const voiceNoteHTML = this.wrapMedia(vn, false);
        this.editor.focus();
        document.execCommand('insertHTML', false, voiceNoteHTML);
    }
    
    async insertImage() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            Utils.showAlert('Mengupload gambar...', 'info');
            const result = await Utils.uploadFile(file, CONFIG.STORAGE_BUCKETS.MATERI_GAMBAR, 'materi');
            
            if (result.success) {
                const img = '<img src="' + result.url + '" alt="Gambar" style="max-width:100%;border-radius:8px;">';
                const imgHTML = this.wrapMedia(img, true);
                this.editor.focus();
                document.execCommand('insertHTML', false, imgHTML);
                Utils.showAlert('Gambar berhasil!', 'success');
            }
        };
        
        input.click();
    }
    
    async insertDocument() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,.doc,.docx';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            // Validasi tipe file
            const isAllowed = CONFIG.ALLOWED_DOC.includes(file.type) || file.name.match(/\.(pdf|doc|docx)$/i);
            if (!isAllowed) {
                Utils.showAlert('Tipe file tidak didukung! Gunakan PDF atau Word.', 'error');
                return;
            }
            
            Utils.showAlert('Mengupload dokumen...', 'info');
            const result = await Utils.uploadFile(file, CONFIG.STORAGE_BUCKETS.MATERI_DOKUMEN, 'materi');
            
            if (result.success) {
                const isPdf = file.name.toLowerCase().endsWith('.pdf');
                const icon = isPdf ? Icons.document : Icons.documentText;
                const label = isPdf ? 'Lihat/Download PDF' : 'Download Dokumen Word';
                
                const docHTML = `
                    <div style="display:inline-block; padding:15px; background:#fff; border:1px solid #e2e8f0; border-radius:10px; margin:10px 0; text-align:left;">
                        <span style="font-size:24px; margin-right:10px;">${icon}</span>
                        <a href="${result.url}" target="_blank" style="text-decoration:none; color:#4F46E5; font-weight:700; font-size:14px;">
                            ${label}: ${file.name}
                        </a>
                    </div>
                `;
                const wrappedHTML = this.wrapMedia(docHTML, false);
                this.editor.focus();
                document.execCommand('insertHTML', false, wrappedHTML);
                Utils.showAlert('Dokumen berhasil diupload!', 'success');
            }
        };
        
        input.click();
    }

    async insertYouTube() {
        const { value: url } = await Swal.fire({
            title: 'Tambah Video YouTube',
            input: 'text',
            inputLabel: 'Masukkan URL YouTube',
            inputPlaceholder: 'https://www.youtube.com/watch?v=xxxxxxxx',
            showCancelButton: true,
            confirmButtonText: 'Tambahkan',
            cancelButtonText: 'Batal',
            inputValidator: (value) => {
                if (!value) return 'URL tidak boleh kosong!';
            }
        });

        if (url) {
            const videoId = Utils.extractYouTubeId(url);
            if (!videoId) {
                Utils.showAlert('URL YouTube tidak valid!', 'error');
                return;
            }
            
            const embed = '<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;max-width:100%;border-radius:8px;"><iframe src="https://www.youtube.com/embed/' + videoId + '" style="position:absolute;top:0;left:0;width:100%;height:100%;" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>';
            const embedHTML = this.wrapMedia(embed, false);
            
            this.editor.focus();
            document.execCommand('insertHTML', false, embedHTML);
            Utils.showAlert('Video YouTube ditambahkan!', 'success');
        }
    }
    
    insertArabicTemplate() {
        const arabicHTML = '<div contenteditable="true" style="direction:rtl;text-align:right;font-family:Amiri,Scheherazade New,serif;font-size:22px;line-height:2.2;padding:15px;background:#fdf8f0;border-radius:8px;border-right:4px solid #4F46E5;margin:10px 0;">اكتب النص العربي هنا</div>';
        
        this.editor.focus();
        document.execCommand('insertHTML', false, arabicHTML);
    }
    
    getContent() {
        return this.editor.innerHTML;
    }
    
    setContent(html) {
        this.editor.innerHTML = html || '';
    }
    
    clear() {
        this.editor.innerHTML = '';
    }
}

console.log('RichContentEditor ready:', typeof RichContentEditor);