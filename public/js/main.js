// Fetch dashboard stats
async function loadStats() {
    try {
        const res = await fetch('/api/dashboard');
        const data = await res.json();

        document.getElementById('total').textContent = data.total || 0;
        document.getElementById('pending').textContent = data.pending || 0;
        document.getElementById('in_progress').textContent = data.in_progress || 0;
        document.getElementById('resolved').textContent = data.resolved || 0;
    } catch (err) {
        console.error('Stats error:', err);
    }
}

// Fetch recent issues
async function loadIssues() {
    try {
        const res = await fetch('/api/issues');
        const issues = await res.json();

        const list = document.getElementById('issues-list');
        if (!list) return;

        if (issues.length === 0) {
            list.innerHTML = '<p style="text-align:center; color:#666;">No issues reported yet. Be the first! 🦸</p>';
            return;
        }

        list.innerHTML = issues.map(issue => `
      <div class="issue-card">
        ${issue.image_path 
          ? `<img src="/uploads/${issue.image_path}" alt="issue">` 
          : `<div style="width:80px;height:80px;background:#e0e0e0;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:30px;">📍</div>`
        }
        <div class="issue-info">
          <h3>${issue.title}</h3>
          <p>${issue.description || 'No description'}</p>
          <p style="margin-top:5px;">📍 ${issue.address || 'Location not set'}</p>
          <p>👍 ${issue.votes} votes | 🏷️ ${issue.category || 'Uncategorized'}</p>
        </div>
        <span class="badge ${issue.status}">${issue.status}</span>
      </div>
    `).join('');

  } catch (err) {
    console.error('Issues error:', err);
  }
}

// Run on page load
loadStats();
loadIssues();