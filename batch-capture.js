// Batch Capture System for SnapFull Pro
// Handles multiple URL capture and ZIP file creation

class BatchCapture {
    constructor() {
        this.isProcessing = false;
        this.currentUrls = [];
        this.currentIndex = 0;
        this.capturedBlobs = [];
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Mode selection buttons
        const singleModeBtn = document.getElementById('single-mode-btn');
        const batchModeBtn = document.getElementById('batch-mode-btn');
        
        if (singleModeBtn) {
            singleModeBtn.addEventListener('click', () => this.switchToSingleMode());
        }
        
        if (batchModeBtn) {
            batchModeBtn.addEventListener('click', () => this.switchToBatchMode());
        }

        // Batch capture controls
        const startBatchBtn = document.getElementById('start-batch-btn');
        const clearUrlsBtn = document.getElementById('clear-urls-btn');
        
        if (startBatchBtn) {
            startBatchBtn.addEventListener('click', () => this.startBatchCapture());
        }
        
        if (clearUrlsBtn) {
            clearUrlsBtn.addEventListener('click', () => this.clearUrls());
        }
    }

    switchToSingleMode() {
        // Hide batch UI, show single mode
        const batchUI = document.getElementById('batch-capture-ui');
        const singleModeBtn = document.getElementById('single-mode-btn');
        const batchModeBtn = document.getElementById('batch-mode-btn');
        
        if (batchUI) batchUI.style.display = 'none';
        if (singleModeBtn) singleModeBtn.classList.add('active');
        if (batchModeBtn) batchModeBtn.classList.remove('active');
        
        // Reset any ongoing batch processing
        this.resetBatchState();
    }

    switchToBatchMode() {
        // Check if user is Pro
        if (window.paymentManager && !window.paymentManager.canAccessPremium()) {
            window.paymentManager.showPaywall('Batch Capture');
            return;
        }

        // Show batch UI, hide single mode
        const batchUI = document.getElementById('batch-capture-ui');
        const singleModeBtn = document.getElementById('single-mode-btn');
        const batchModeBtn = document.getElementById('batch-mode-btn');
        
        if (batchUI) batchUI.style.display = 'block';
        if (singleModeBtn) singleModeBtn.classList.remove('active');
        if (batchModeBtn) batchModeBtn.classList.add('active');
    }

    clearUrls() {
        const urlInput = document.getElementById('url-input');
        if (urlInput) {
            urlInput.value = '';
        }
        this.resetBatchState();
    }

    resetBatchState() {
        this.isProcessing = false;
        this.currentUrls = [];
        this.currentIndex = 0;
        this.capturedBlobs = [];
        
        // Hide progress
        const batchProgress = document.getElementById('batch-progress');
        if (batchProgress) batchProgress.style.display = 'none';
        
        // Reset button
        const startBatchBtn = document.getElementById('start-batch-btn');
        if (startBatchBtn) {
            startBatchBtn.textContent = 'Start Batch Capture';
            startBatchBtn.disabled = false;
        }
    }

    async startBatchCapture() {
        // Check if user is Pro
        if (window.paymentManager && !window.paymentManager.canAccessPremium()) {
            window.paymentManager.showPaywall('Batch Capture');
            return;
        }

        const urlInput = document.getElementById('url-input');
        if (!urlInput) return;

        // Parse URLs
        const urls = urlInput.value
            .split('\n')
            .map(url => url.trim())
            .filter(url => url && this.isValidUrl(url));

        if (urls.length === 0) {
            this.showMessage('Please enter at least one valid URL', 'error');
            return;
        }

        if (urls.length > 10) {
            this.showMessage('Maximum 10 URLs allowed per batch', 'error');
            return;
        }

        // Start batch processing
        this.isProcessing = true;
        this.currentUrls = urls;
        this.currentIndex = 0;
        this.capturedBlobs = [];

        // Update UI
        const startBatchBtn = document.getElementById('start-batch-btn');
        const batchProgress = document.getElementById('batch-progress');
        
        if (startBatchBtn) {
            startBatchBtn.textContent = 'Processing...';
            startBatchBtn.disabled = true;
        }
        
        if (batchProgress) {
            batchProgress.style.display = 'block';
        }

        // Process each URL
        await this.processNextUrl();
    }

    async processNextUrl() {
        if (this.currentIndex >= this.currentUrls.length) {
            // All URLs processed, create ZIP
            await this.createZipFile();
            return;
        }

        const currentUrl = this.currentUrls[this.currentIndex];
        
        // Update progress
        this.updateProgress(currentUrl, this.currentIndex + 1, this.currentUrls.length);

        try {
            // Create a new tab for this URL
            const tab = await this.createTabForUrl(currentUrl);
            
            // Wait for page to load
            await this.waitForTabLoad(tab.id);
            
            // Capture the page
            const blobs = await this.captureTab(tab.id);
            
            // Store the blobs with URL info
            this.capturedBlobs.push({
                url: currentUrl,
                blobs: blobs,
                filename: this.getFilenameFromUrl(currentUrl)
            });

            // Close the tab
            chrome.tabs.remove(tab.id);

            // Process next URL
            this.currentIndex++;
            setTimeout(() => this.processNextUrl(), 2000); // 2 second delay to respect Chrome rate limits

        } catch (error) {
            console.error('Error processing URL:', currentUrl, error);
            this.showMessage(`Error capturing ${currentUrl}: ${error.message}`, 'error');
            
            // Continue with next URL
            this.currentIndex++;
            setTimeout(() => this.processNextUrl(), 2000); // 2 second delay to respect Chrome rate limits
        }
    }

    async createTabForUrl(url) {
        return new Promise((resolve, reject) => {
            chrome.tabs.create({ url: url, active: false }, (tab) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else {
                    resolve(tab);
                }
            });
        });
    }

    async waitForTabLoad(tabId) {
        return new Promise((resolve) => {
            const checkComplete = () => {
                chrome.tabs.get(tabId, (tab) => {
                    if (tab && tab.status === 'complete') {
                        // Additional delay to ensure page is fully rendered
                        setTimeout(resolve, 2000);
                    } else {
                        setTimeout(checkComplete, 500);
                    }
                });
            };
            checkComplete();
        });
    }

    async captureTab(tabId) {
        return new Promise((resolve, reject) => {
            // Inject the page script
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['page.js']
            }, () => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }

                // Set up message listener for this capture
                const messageListener = (request, sender, sendResponse) => {
                    if (request.msg === 'capture' && sender.tab.id === tabId) {
                        // Handle the capture
                        this.handleTabCapture(request, sendResponse, resolve, reject);
                        return true;
                    }
                };

                chrome.runtime.onMessage.addListener(messageListener);

                // Start the capture process
                chrome.tabs.sendMessage(tabId, { msg: 'scrollPage' }, () => {
                    if (chrome.runtime.lastError) {
                        chrome.runtime.onMessage.removeListener(messageListener);
                        reject(new Error(chrome.runtime.lastError.message));
                    }
                });
            });
        });
    }

    handleTabCapture(request, sendResponse, resolve, reject) {
        // This is a simplified version - in a real implementation,
        // you'd need to handle the full capture process here
        // For now, we'll use the existing CaptureAPI
        
        chrome.tabs.captureVisibleTab(null, { format: 'png' }, (dataURI) => {
            if (dataURI) {
                const image = new Image();
                image.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = image.width;
                    canvas.height = image.height;
                    ctx.drawImage(image, 0, 0);
                    
                    canvas.toBlob((blob) => {
                        resolve([blob]);
                    }, 'image/png');
                };
                image.src = dataURI;
            } else {
                reject(new Error('Failed to capture tab'));
            }
        });
    }

    async createZipFile() {
        try {
            const zip = new JSZip();
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

            // Add each captured page to the ZIP
            for (let i = 0; i < this.capturedBlobs.length; i++) {
                const capture = this.capturedBlobs[i];
                const baseFilename = capture.filename.replace('.png', '');
                
                for (let j = 0; j < capture.blobs.length; j++) {
                    const blob = capture.blobs[j];
                    const filename = capture.blobs.length > 1 
                        ? `${baseFilename}-part${j + 1}.png`
                        : `${baseFilename}.png`;
                    
                    zip.file(filename, blob);
                }
            }

            // Generate ZIP file
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            
            // Download the ZIP file
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `snapfull-batch-${timestamp}.zip`;
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            // Show success message
            this.showMessage(`✅ Batch capture complete! ${this.capturedBlobs.length} pages saved to ZIP file.`, 'success');
            
            // Reset state
            this.resetBatchState();

        } catch (error) {
            console.error('Error creating ZIP file:', error);
            this.showMessage('Error creating ZIP file: ' + error.message, 'error');
            this.resetBatchState();
        }
    }

    updateProgress(currentUrl, current, total) {
        const currentUrlSpan = document.getElementById('current-url');
        const progressText = document.getElementById('batch-progress-text');
        
        if (currentUrlSpan) {
            currentUrlSpan.textContent = currentUrl;
        }
        
        if (progressText) {
            progressText.textContent = `${current}/${total}`;
        }
    }

    getFilenameFromUrl(url) {
        try {
            const urlObj = new URL(url);
            let name = urlObj.hostname.replace(/^www\./, '');
            name = name.replace(/[^a-zA-Z0-9.-]/g, '-');
            return `screencapture-${name}-${Date.now()}.png`;
        } catch (error) {
            return `screencapture-${Date.now()}.png`;
        }
    }

    isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    showMessage(text, type = 'info') {
        // Create temporary message element
        const message = document.createElement('div');
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 10px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 8px 16px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 1000;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            max-width: 300px;
            text-align: center;
        `;
        
        document.body.appendChild(message);
        
        // Remove after 4 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 4000);
    }
}

// Initialize batch capture system
window.batchCapture = new BatchCapture();
