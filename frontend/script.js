document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const cameraBtn = document.getElementById('camera-btn');
    const uploadSection = document.getElementById('upload-section');
    const resultSection = document.getElementById('result-section');
    const imagePreview = document.getElementById('image-preview');
    const extractedText = document.getElementById('extracted-text');
    const confidenceScore = document.getElementById('confidence-score');
    const resetBtn = document.getElementById('reset-btn');
    const copyBtn = document.getElementById('copy-btn');
    const cameraContainer = document.getElementById('camera-container');
    const videoFeed = document.getElementById('video-feed');
    const captureBtn = document.getElementById('capture-btn');
    const closeCameraBtn = document.getElementById('close-camera-btn');
    const toast = document.getElementById('toast');

    let stream = null;

    // Drag & Drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });

    // File Browse
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    // Camera
    cameraBtn.addEventListener('click', async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoFeed.srcObject = stream;
            dropZone.classList.add('hidden');
            cameraContainer.classList.remove('hidden');
        } catch (err) {
            showToast('Error accessing camera: ' + err.message);
        }
    });

    captureBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        canvas.width = videoFeed.videoWidth;
        canvas.height = videoFeed.videoHeight;
        canvas.getContext('2d').drawImage(videoFeed, 0, 0);
        
        canvas.toBlob((blob) => {
            const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
            handleFile(file);
            stopCamera();
        }, 'image/jpeg');
    });

    closeCameraBtn.addEventListener('click', stopCamera);

    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        cameraContainer.classList.add('hidden');
        dropZone.classList.remove('hidden');
    }

    // Handle File Upload
    async function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            showToast('Please upload an image file.');
            return;
        }

        // Show Preview
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            uploadSection.classList.add('hidden');
            resultSection.classList.remove('hidden');
            extractedText.textContent = "Processing...";
            confidenceScore.textContent = "--%";
        };
        reader.readAsDataURL(file);

        // Upload to Backend
        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('http://localhost:5000/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                extractedText.textContent = data.text;
                confidenceScore.textContent = (data.confidence * 100).toFixed(1) + '%';
            } else {
                extractedText.textContent = "Error: " + data.error;
                showToast(data.error);
            }
        } catch (err) {
            extractedText.textContent = "Error connecting to server.";
            showToast('Network error.');
        }
    }

    // Reset
    resetBtn.addEventListener('click', () => {
        resultSection.classList.add('hidden');
        uploadSection.classList.remove('hidden');
        fileInput.value = '';
        imagePreview.src = '';
        extractedText.textContent = '';
    });

    // Copy Text
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(extractedText.textContent)
            .then(() => showToast('Text copied to clipboard!'))
            .catch(() => showToast('Failed to copy text.'));
    });

    // Toast Notification
    function showToast(message) {
        const toastMsg = document.getElementById('toast-message');
        toastMsg.textContent = message;
        toast.classList.remove('hidden');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }
});
