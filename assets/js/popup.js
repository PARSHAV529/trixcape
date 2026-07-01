// Close popup when clicking outside the content area
window.addEventListener('click', (event) => {
   const popup = document.getElementById('imagePopup');
   if (event.target === popup) {
       popup.style.display = 'none';
   }
});

// Video popup handler - only for elements with data-videos attribute
document.querySelectorAll('.pro[data-videos]').forEach((item) => {
    item.addEventListener('click', () => {
        const popup = document.getElementById('videoPopup');
        const scrollArea = popup.querySelector('.scroll-area');
        const videos = JSON.parse(item.getAttribute('data-videos'));
 
        // Clear previous content
        scrollArea.innerHTML = '';
 
        let videoElements = [];
        let autoQueueIndex = 0;       // Current position in auto-queue
        let isManualOverride = false;  // True when user manually plays a different video
        let manualVideoIndex = -1;    // Index of the manually played video
        // Counter-based flag: > 0 means code is controlling playback, ignore events
        let programmaticAction = 0;

        // Programmatically play a video (won't trigger our manual-detection logic)
        function codePlay(videoIndex) {
            if (videoIndex < 0 || videoIndex >= videoElements.length) return;
            programmaticAction++;
            // First pause all others
            videoElements.forEach((v, i) => {
                if (i !== videoIndex && !v.paused) {
                    v.pause();
                }
            });
            videoElements[videoIndex].play().then(() => {
                programmaticAction--;
            }).catch(() => {
                programmaticAction--;
            });
        }

        // Programmatically pause a video
        function codePause(videoIndex) {
            if (videoIndex < 0 || videoIndex >= videoElements.length) return;
            if (!videoElements[videoIndex].paused) {
                programmaticAction++;
                videoElements[videoIndex].pause();
                programmaticAction--;
            }
        }

        // Add new videos to the popup
        videos.forEach((src, index) => {
            const video = document.createElement('video');
            video.setAttribute("class", 'popup_video');
            video.controls = true;
            video.src = src;
            video.type = 'video/mp4';
            video.preload = 'metadata';
            video.style.borderRadius = '10px';
            video.style.marginBottom = '10px';
            scrollArea.appendChild(video);
            videoElements.push(video);

            // PLAY event — only respond to USER clicks, not our code
            video.addEventListener('play', () => {
                if (programmaticAction > 0) return;

                // User manually hit play on this video
                isManualOverride = true;
                manualVideoIndex = index;

                // Pause every other video programmatically
                programmaticAction++;
                videoElements.forEach((v, i) => {
                    if (i !== index && !v.paused) {
                        v.pause();
                    }
                });
                programmaticAction--;
            });

            // PAUSE event — only respond to USER clicks, not our code
            video.addEventListener('pause', () => {
                if (programmaticAction > 0) return;
                if (video.ended) return;

                // User manually paused the video they were playing
                if (isManualOverride && index === manualVideoIndex) {
                    isManualOverride = false;
                    manualVideoIndex = -1;
                    // Resume auto-queue (deferred to avoid browser play() rejection)
                    setTimeout(() => codePlay(autoQueueIndex), 50);
                }
            });

            // ENDED event — always handle (both auto and manual)
            video.addEventListener('ended', () => {
                if (isManualOverride && index === manualVideoIndex) {
                    // Manual video finished — go back to auto-queue
                    isManualOverride = false;
                    manualVideoIndex = -1;
                    setTimeout(() => codePlay(autoQueueIndex), 50);
                } else if (!isManualOverride && index === autoQueueIndex) {
                    // Auto-queue video finished — advance to next
                    autoQueueIndex++;
                    if (autoQueueIndex < videoElements.length) {
                        setTimeout(() => codePlay(autoQueueIndex), 50);
                    }
                }
            });
        });

        // Start auto-queue: play first video
        if (videoElements.length > 0) {
            codePlay(0);
        }
 
        // Show the popup
        popup.style.display = 'flex';
    });
 });
 
 // Close the popup when clicking the close button
 document.querySelectorAll('.close').forEach((item)=>{
    item.addEventListener('click', () => {
        const popup = document.getElementById('videoPopup');
        document.getElementById('imagePopup').style.display = 'none';
        popup.style.display = 'none';
      
     
        // Pause all videos when the popup is closed
        const videos = popup.querySelectorAll('video');
        videos.forEach((video) => video.pause());
     });
 })
 
 // Close the popup when clicking outside the content area
 window.addEventListener('click', (event) => {
    const popup = document.getElementById('videoPopup');
    if (event.target === popup) {
        popup.style.display = 'none';
 
        // Pause all videos when the popup is closed
        const videos = popup.querySelectorAll('video');
        videos.forEach((video) => video.pause());
    }
 });
 
 // Image popup handler - only for elements with data-images attribute
 document.querySelectorAll('.pro[data-images]').forEach((item) => {
    item.addEventListener('click', () => {
        const popup = document.getElementById('imagePopup');
        const scrollArea = popup.querySelector('.scroll-area');
        const images = JSON.parse(item.getAttribute('data-images'));
 
        // Clear previous images
        scrollArea.innerHTML = '';
 
        // Add new images to the popup
        images.forEach((src) => {
            const img = document.createElement('img');
            img.src = src;
            img.alt = 'Popup Image';
            scrollArea.appendChild(img);
        });
 
        // Show popup
        popup.style.display = 'flex';
    });
 });