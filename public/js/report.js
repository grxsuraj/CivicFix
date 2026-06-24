// Get user location
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            document.getElementById('latitude').value = position.coords.latitude;
            document.getElementById('longitude').value = position.coords.longitude;
            document.getElementById('address').value =
                `Lat: ${position.coords.latitude.toFixed(4)}, Long: ${position.coords.longitude.toFixed(4)}`;
            alert('✅ Location detected!');
        });
    } else {
        alert('Geolocation not supported!');
    }
}

// AI Categorize image
document.getElementById('image').addEventListener('change', async(e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Convert image to base64
    const reader = new FileReader();
    reader.onload = async(event) => {
        const base64 = event.target.result.split(',')[1];

        try {
            const res = await fetch('/api/ai-categorize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: base64 })
            });

            const data = await res.json();

            if (data.category) {
                // Show AI result
                document.getElementById('ai-result').style.display = 'block';
                document.getElementById('ai-category').textContent = '🏷️ Category: ' + data.category;
                document.getElementById('ai-description').textContent = '📝 ' + data.description;

                // Auto fill form
                document.getElementById('category').value = data.category;
                if (!document.getElementById('title').value) {
                    document.getElementById('title').value = data.category + ' Issue';
                }
                if (!document.getElementById('description').value) {
                    document.getElementById('description').value = data.description;
                }
            }
        } catch (err) {
            console.error('AI error:', err);
        }
    };
    reader.readAsDataURL(file);
});

// Submit issue
async function submitIssue() {
    const title = document.getElementById('title').value;
    const description = document.getElementById('description').value;
    const category = document.getElementById('category').value;
    const latitude = document.getElementById('latitude').value;
    const longitude = document.getElementById('longitude').value;
    const address = document.getElementById('address').value;
    const image = document.getElementById('image').files[0];

    if (!title) {
        alert('Please enter issue title!');
        return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('latitude', latitude);
    formData.append('longitude', longitude);
    formData.append('address', address);
    formData.append('user_id', 1); // Default user for now
    if (image) formData.append('image', image);

    try {
        const res = await fetch('/api/issues', {
            method: 'POST',
            body: formData
        });

        const data = await res.json();

        if (data.success) {
            document.getElementById('success-msg').style.display = 'block';
            document.querySelector('.submit-btn').disabled = true;
        }
    } catch (err) {
        console.error('Submit error:', err);
        alert('Error submitting issue!');
    }
}