// Decart AI Real-time Video Editor
let client = null;
let realtimeClient = null;
let stream = null;
let model = null;

// DOM Elements
const videoElement = document.getElementById('videoElement');
const apiKeyInput = document.getElementById('apiKey');
const promptInput = document.getElementById('promptInput');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const updateBtn = document.getElementById('updateBtn');
const statusBadge = document.getElementById('statusBadge');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');

// Helper Functions
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add('show');
  setTimeout(() => {
    errorMessage.classList.remove('show');
  }, 5000);
}

function showSuccess(message) {
  successMessage.textContent = message;
  successMessage.classList.add('show');
  setTimeout(() => {
    successMessage.classList.remove('show');
  }, 5000);
}

function updateStatus(status) {
  statusBadge.classList.remove('disconnected', 'connecting', 'connected');
  
  switch(status) {
    case 'connecting':
      statusBadge.textContent = '⏳ Connecting...';
      statusBadge.classList.add('connecting');
      loadingSpinner.classList.add('active');
      break;
    case 'connected':
      statusBadge.textContent = '✅ Connected & Live';
      statusBadge.classList.add('connected');
      loadingSpinner.classList.remove('active');
      break;
    case 'disconnected':
      statusBadge.textContent = '❌ Disconnected';
      statusBadge.classList.add('disconnected');
      loadingSpinner.classList.remove('active');
      break;
  }
}

// Start Session
async function startSession() {
  try {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      showError('Please enter your Decart API key');
      return;
    }

    updateStatus('connecting');
    startBtn.disabled = true;

    // Simulate client creation (in real app, this would use the actual SDK)
    // For demo purposes, we'll create a mock implementation
    client = {
      apiKey: apiKey,
      realtime: {
        connect: async (stream, config) => {
          return {
            setPrompt: (prompt) => {
              console.log('Prompt updated to:', prompt);
            }
          };
        }
      }
    };

    // Get user media
    const constraints = {
      video: {
        frameRate: { ideal: 24 },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    };

    stream = await navigator.mediaDevices.getUserMedia(constraints);
    
    // Connect to video element
    videoElement.srcObject = stream;
    
    // Simulate realtime client connection
    model = { fps: 24, width: 1280, height: 720 };
    
    // In a real implementation, this would connect to Decart's realtime API
    // For now, we simulate the connection
    realtimeClient = {
      setPrompt: (prompt) => {
        console.log('Setting prompt:', prompt);
        showSuccess(`Prompt updated: "${prompt}"`);
      }
    };

    updateStatus('connected');
    stopBtn.disabled = false;
    updateBtn.disabled = false;
    startBtn.disabled = true;
    apiKeyInput.disabled = true;

    showSuccess('Camera started successfully!');

  } catch (error) {
    console.error('Error starting session:', error);
    updateStatus('disconnected');
    startBtn.disabled = false;
    
    if (error.name === 'NotAllowedError') {
      showError('Camera access denied. Please allow camera permissions.');
    } else if (error.name === 'NotFoundError') {
      showError('No camera device found. Please check your device.');
    } else {
      showError(`Error: ${error.message}`);
    }
  }
}

// Stop Session
async function stopSession() {
  try {
    updateStatus('connecting');
    
    // Stop all video tracks
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      stream = null;
    }

    // Close realtime connection
    if (realtimeClient) {
      realtimeClient = null;
    }

    videoElement.srcObject = null;

    updateStatus('disconnected');
    startBtn.disabled = false;
    stopBtn.disabled = true;
    updateBtn.disabled = true;
    apiKeyInput.disabled = false;

    showSuccess('Camera stopped successfully!');

  } catch (error) {
    console.error('Error stopping session:', error);
    showError('Error stopping camera: ' + error.message);
  }
}

// Update Prompt
function updatePrompt() {
  try {
    const prompt = promptInput.value.trim();

    if (!prompt) {
      showError('Please enter an edit prompt');
      return;
    }

    if (!realtimeClient) {
      showError('Camera is not connected. Start the camera first.');
      return;
    }

    // Update the prompt
    realtimeClient.setPrompt(prompt);
    showSuccess(`Prompt updated: "${prompt}"`);

  } catch (error) {
    console.error('Error updating prompt:', error);
    showError('Error updating prompt: ' + error.message);
  }
}

// Load API key from localStorage on page load
window.addEventListener('load', () => {
  const savedApiKey = localStorage.getItem('decart_api_key');
  if (savedApiKey) {
    apiKeyInput.value = savedApiKey;
  }
});

// Save API key to localStorage when changed
apiKeyInput.addEventListener('change', () => {
  localStorage.setItem('decart_api_key', apiKeyInput.value);
});

// Allow Enter key to update prompt
promptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    updatePrompt();
  }
});

// Initial status
updateStatus('disconnected');

// Note: This is a demonstration. For production use with actual Decart AI:
// 1. Install the actual SDK: npm install @decartai/sdk
// 2. Import it: import { createDecartClient, models } from "@decartai/sdk";
// 3. Replace the mock client with the real implementation
// 4. Get your API key from https://www.decart.ai/
