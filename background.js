chrome.action.onClicked.addListener(() => {
    chrome.tabs.create({ url: chrome.runtime.getURL('hero.html') });
});

let heroModeActive = false;
let blockedUrls = [];

// Convert patterns to regex for URL matching
function patternToRegex(pattern) {
    // Remove leading asterisk if present
    pattern = pattern.replace(/^\*/, '').trim();
    
    // Escape special regex characters except *
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
    
    // Match http or https, with any subdomain (including www)
    // The pattern matches: protocol + optional subdomains + domain + optional path
    return new RegExp('^https?://(?:[^/]+\\.)?' + escaped + '(?:[/?#]|$)', 'i');
}

// Enable blocking
function enableBlocking() {
    heroModeActive = true;
    chrome.storage.local.get('blocked', (data) => {
        const patterns = (data.blocked || '').split(',').map(x => x.trim()).filter(Boolean);
        console.log('Enabling blocking for patterns:', patterns);
        
        // Convert patterns to regex
        blockedUrls = patterns.map(pattern => ({
            pattern: pattern,
            regex: patternToRegex(pattern)
        }));
        console.log('Blocked URL patterns:', blockedUrls);
    });
}

// Disable blocking
function disableBlocking() {
    heroModeActive = false;
    blockedUrls = [];
    console.log('Blocking disabled');
}

// Listen for navigation events
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
    if (!heroModeActive || details.frameId !== 0) return; // Only block main frame
    
    const url = details.url;
    console.log('Checking URL:', url);
    
    // Check if URL matches any blocked pattern
    for (const item of blockedUrls) {
        if (item.regex.test(url)) {
            console.log('Blocking URL:', url, 'matched pattern:', item.pattern);
            // Redirect to block page
            chrome.tabs.update(details.tabId, { url: chrome.runtime.getURL('block.html') });
            break;
        }
    }
});

// Listen for messages from hero.html
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
    console.log('Hero Mode message received:', req.heroMode);
    
    if (req.heroMode === 'on') {
        enableBlocking();
    } else if (req.heroMode === 'off') {
        disableBlocking();
    }
});

// Initialize blocking state on extension startup
chrome.runtime.onStartup.addListener(() => {
    // Extension could restore hero mode state here if needed
    console.log('Extension started');
});