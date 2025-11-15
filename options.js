const textarea = document.getElementById('blocked');
const saveBtn = document.getElementById('save');
const msg = document.getElementById('msg');

// Load saved list
chrome.storage.local.get({ blocked: 'youtube.com' }, (data) => {
    textarea.value = data.blocked;
});

function sanitizeInput(str) {
    return str.split(/[,\n]/)
        .map(e => e.trim())
        .filter(e => e.length > 0)
        .join(',');
}

saveBtn.onclick = function() {
    const val = sanitizeInput(textarea.value);
    chrome.storage.local.set({ blocked: val }, () => {
        msg.textContent = 'Blocked websites updated!';
        setTimeout(() => msg.textContent = '', 1800);
    });
};
