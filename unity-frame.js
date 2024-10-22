// Function to adjust zoom based on the container's size
function adjustIframeZoom() {
    const iframe = document.getElementById('shrink-iframe');
    const parent = document.getElementById('shrink-iframe-parent');

    // Get the parent container's width
    const parentWidth = parent.offsetWidth;

    // The original width of the Unity project (1920px in this case)
    const originalWidth = 1920;

    // Calculate the zoom factor based on the parent container's width
    const zoomFactor = parentWidth / originalWidth * 1.5;

    // Apply the zoom factor to the iframe
    iframe.style.zoom = zoomFactor;
}

// Run the function initially when the page loads
window.addEventListener('load', adjustIframeZoom);

// Adjust zoom whenever the window is resized
window.addEventListener('resize', adjustIframeZoom);
