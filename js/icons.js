/**
 * Icons.js - Versi Sederhana (Emoji Mapping)
 */
console.log('=== icons.js loaded ===');
window.Icons = {
    // Mapper agar kode yang menggunakan Icons.nama tetap jalan tapi mengeluarkan emoji
    home: '🏠', dashboard: '📊', bookOpen: '📖', documentText: '📝', pencil: '✏️',
    checkCircle: '✅', plusCircle: '➕', microphone: '🎙️', image: '🖼️', youtube: '▶️',
    link: '🔗', eye: '👁️', trash: '🗑️', save: '💾', refresh: '🔄', userGraduate: '👨‍🎓',
    clock: '⏳', logout: '🚪', inboxEmpty: '📭', moon: '☾', xClose: '✕',
    playSolid: '▶', stopSolid: '⏹', circleFilledRed: '🔴', 
    load: function() { /* Logic load bisa dikosongkan jika HTML sudah diisi emoji langsung */ }
};

// Auto-load icons when DOM is ready
document.addEventListener('DOMContentLoaded', () => Icons.load());