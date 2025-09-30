// Copyright (c) 2012,2013 Peter Coles - http://mrcoles.com/ - All rights reserved.
// Use of this source code is governed by the MIT License found in LICENSE


//
// State fields
//

var currentTab, // result of chrome.tabs.query of current active tab
    resultWindowId; // window id for putting resulting images


//
// Utility methods
//

function $(id) { return document.getElementById(id); }
function show(id) { $(id).style.display = 'block'; }
function hide(id) { $(id).style.display = 'none'; }


function getFilename(contentURL) {
    var name = contentURL.split('?')[0].split('#')[0];
    if (name) {
        name = name
            .replace(/^https?:\/\//, '')
            .replace(/[^A-z0-9]+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^[_\-]+/, '')
            .replace(/[_\-]+$/, '');
        name = '-' + name;
    } else {
        name = '';
    }
    return 'screencapture' + name + '-' + Date.now() + '.png';
}


//
// Capture Handlers
//


function displayCaptures(filenames) {
    if (!filenames || !filenames.length) {
        show('uh-oh');
        return;
    }

    _displayCapture(filenames);
}

function resetUI() {
    // Show instructions, hide loading
    const instructions = document.getElementById('instructions');
    const loading = document.getElementById('loading');
    if (instructions) instructions.style.display = 'block';
    if (loading) loading.style.display = 'none';
}


function _displayCapture(filenames, index) {
    index = index || 0;

    var filename = filenames[index];
    var last = index === filenames.length - 1;

    // For blob URLs, we'll trigger download instead of opening in new tab
    if (filename.startsWith('blob:')) {
        // The download was already triggered in saveBlob, so we just need to show success
        if (last) {
            hide('loading');
            show('success');
            // Reset UI and close popup after showing success
            setTimeout(() => {
                resetUI();
                window.close();
            }, 2000);
        }
    } else {
        // Legacy file system URLs (shouldn't happen with new implementation)
        if (currentTab.incognito && index === 0) {
            chrome.windows.create({
                url: filename,
                incognito: false,
                focused: last
            }, function(win) {
                resultWindowId = win.id;
            });
        } else {
            chrome.tabs.create({
                url: filename,
                active: last,
                windowId: resultWindowId,
                openerTabId: currentTab.id,
                index: (currentTab.incognito ? 0 : currentTab.index) + 1 + index
            });
        }
    }

    if (!last) {
        _displayCapture(filenames, index + 1);
    }
}


function errorHandler(reason) {
    show('uh-oh'); // TODO - extra uh-oh info?
}


function progress(complete) {
    if (complete === 0) {
        // Page capture has just been initiated.
        show('loading');
    }
    else {
        $('bar').style.width = parseInt(complete * 100, 10) + '%';
    }
}


function splitnotifier() {
    show('split-image');
}


//
// start doing stuff immediately! - including error cases
//

// Wait for payment manager to initialize before setting up UI
function initializeUI() {
    // Set up mode buttons
    const singleModeBtn = document.getElementById('single-mode-btn');
    const batchModeBtn = document.getElementById('batch-mode-btn');
    
    if (singleModeBtn) {
        singleModeBtn.addEventListener('click', () => {
            // Switch to single mode
            const batchUI = document.getElementById('batch-capture-ui');
            if (batchUI) batchUI.style.display = 'none';
            singleModeBtn.classList.add('active');
            batchModeBtn.classList.remove('active');
            
            // Show instructions when in single mode
            const instructions = document.getElementById('instructions');
            if (instructions) instructions.style.display = 'block';
            
            // Start capture immediately when switching to single mode
            startCapture();
        });
    }
    
    if (batchModeBtn) {
        batchModeBtn.addEventListener('click', () => {
            // Check if user is Pro
            if (window.paymentManager && !window.paymentManager.canAccessPremium()) {
                window.paymentManager.showPaywall('Batch Capture');
                return;
            }
            
            // Switch to batch mode
            const batchUI = document.getElementById('batch-capture-ui');
            if (batchUI) batchUI.style.display = 'block';
            singleModeBtn.classList.remove('active');
            batchModeBtn.classList.add('active');
            
            // Hide instructions when in batch mode
            const instructions = document.getElementById('instructions');
            if (instructions) instructions.style.display = 'none';
        });
    }
}

function startCapture() {
    // Check if we're in batch mode
    const batchUI = document.getElementById('batch-capture-ui');
    if (batchUI && batchUI.style.display !== 'none') {
        // In batch mode, don't start single capture
        return;
    }

    // Hide instructions, show loading
    const instructions = document.getElementById('instructions');
    const loading = document.getElementById('loading');
    if (instructions) instructions.style.display = 'none';
    if (loading) loading.style.display = 'block';

    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        var tab = tabs[0];
        currentTab = tab; // used in later calls to get tab info

        var filename = getFilename(tab.url);

        CaptureAPI.captureToFiles(tab, filename, displayCaptures,
                                  errorHandler, progress, splitnotifier);
    });
}

// Initialize UI after payment system is ready
if (window.paymentManager) {
    // Payment manager is already loaded
    initializeUI();
} else {
    // Wait for payment manager to load
    window.addEventListener('load', function() {
        setTimeout(initializeUI, 100); // Small delay to ensure payment manager is ready
    });
}
