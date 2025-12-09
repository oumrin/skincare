// footer-map.js - Simple footer map only
document.addEventListener('DOMContentLoaded', function() {
    // Wait for everything to load
    setTimeout(function() {
        initFooterMap();
    }, 100);
});

function initFooterMap() {
    // Check if map element exists
    const mapElement = document.getElementById('footer-map');
    if (!mapElement) {
        console.log('No footer map found');
        return;
    }
    
    // Check if Leaflet is loaded
    if (typeof L === 'undefined') {
        console.error('Leaflet not loaded! Check your script tags.');
        console.log('Make sure you have this in your HTML:');
        console.log('<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>');
        return;
    }
    
    console.log('Initializing footer map...');
    
    try {
        // Psar Orussey coordinates
        const lat = 11.5621;
        const lng = 104.9143;
        
        // Create map
        const map = L.map('footer-map').setView([lat, lng], 16);
        
        // Add map tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(map);
        
        // Add simple marker
        L.marker([lat, lng])
            .addTo(map)
            .bindPopup('<b>GlowSkin Store</b><br>Psar Orussey Market');
        
        // Make map non-interactive (view only)
        map.scrollWheelZoom.disable();
        map.dragging.disable();
        map.touchZoom.disable();
        
        // Fix map sizing
        map.invalidateSize();
        
        console.log('✅ Footer map loaded successfully!');
        
    } catch (error) {
        console.error('❌ Failed to load map:', error);
        // Show error message
        document.getElementById('footer-map').innerHTML = `
            <div style="height: 100%; display: flex; align-items: center; justify-content: center; color: #666;">
                <div style="text-align: center;">
                    <i class="bi bi-map" style="font-size: 30px;"></i><br>
                    <small>Map loading failed</small>
                </div>
            </div>
        `;
    }
}

// Simple button functions
function getDirections() {
    window.open('https://maps.google.com/?q=11.5621,104.9143', '_blank');
}

function callStore() {
    // Only works on mobile
    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
        window.location.href = 'tel:+8551234567';
    } else {
        alert('Phone: (855) 123-4567');
    }
}