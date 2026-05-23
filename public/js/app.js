/* === WALRUS MIRROR — APP.JS === */
/* ES5 compatible for TG in-app browser */

// === PARTICLE SYSTEM ===
(function() {
  var canvas = document.getElementById('particles');
  var ctx = canvas.getContext('2d');
  var particles = [];
  var mouse = { x: -1000, y: -1000 };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function Particle() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.radius = Math.random() * 1.5 + 0.5;
    this.opacity = Math.random() * 0.4 + 0.1;
  }

  for (var i = 0; i < 60; i++) {
    particles.push(new Particle());
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      // Mouse repulsion
      var dx = p.x - mouse.x;
      var dy = p.y - mouse.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        p.x += dx * 0.01;
        p.y += dy * 0.01;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(136,176,208,' + p.opacity + ')';
      ctx.fill();

      // Connect nearby particles
      for (var j = i + 1; j < particles.length; j++) {
        var p2 = particles[j];
        var d = Math.sqrt(Math.pow(p.x - p2.x, 2) + Math.pow(p.y - p2.y, 2));
        if (d < 150) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = 'rgba(136,176,208,' + (0.06 * (1 - d / 150)) + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  document.addEventListener('mousemove', function(e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
})();

// === CURSOR TRAIL ===
(function() {
  var dot = document.getElementById('cursorDot');
  var mx = 0, my = 0, dx = 0, dy = 0;

  document.addEventListener('mousemove', function(e) {
    mx = e.clientX;
    my = e.clientY;
  });

  function animate() {
    dx += (mx - dx) * 0.15;
    dy += (my - dy) * 0.15;
    dot.style.left = dx - 8 + 'px';
    dot.style.top = dy - 8 + 'px';
    requestAnimationFrame(animate);
  }
  animate();
})();

// === ARCHIVE LOGIC ===
var API = '';

function setStatus(type, msg) {
  var el = document.getElementById('status');
  el.className = 'status ' + type;
  el.textContent = msg;
}

function setStep(num, state) {
  var step = document.getElementById('step' + num);
  if (!step) return;
  step.className = 'step ' + state;
}

function resetSteps() {
  for (var i = 1; i <= 4; i++) {
    var step = document.getElementById('step' + i);
    if (step) step.className = 'step';
  }
}

function showProgress() {
  var el = document.getElementById('progressSteps');
  el.className = 'progress-steps visible';
  resetSteps();
}

function hideProgress() {
  var el = document.getElementById('progressSteps');
  el.className = 'progress-steps';
}

function showProof(proof) {
  var card = document.getElementById('proofCard');
  var content = document.getElementById('proofContent');
  card.classList.add('visible');
  
  var rows = [
    ['URL', proof.url],
    ['Title', proof.title || '—'],
    ['SHA-256', proof.contentHash],
    ['HTML Blob', '<a href="' + proof.walrusHtmlUrl + '" target="_blank">' + proof.htmlBlobId.slice(0, 24) + '...</a>'],
    ['Screenshot', '<a href="' + proof.walrusScreenshotUrl + '" target="_blank">' + proof.screenshotBlobId.slice(0, 24) + '...</a>'],
    ['Timestamp', new Date(proof.archivedAt * 1000).toISOString()],
    ['Sui TX', proof.txDigest !== 'dev-mode' ? '<a href="https://suiscan.xyz/testnet/tx/' + proof.txDigest + '" target="_blank">' + proof.txDigest.slice(0, 20) + '...</a>' : 'Pending']
  ];
  
  var html = '';
  for (var i = 0; i < rows.length; i++) {
    html += '<div class="proof-row">';
    html += '<span class="proof-label">' + rows[i][0] + '</span>';
    html += '<span class="proof-value">' + rows[i][1] + '</span>';
    html += '</div>';
  }
  content.innerHTML = html;
}

function doArchive() {
  var input = document.getElementById('urlInput');
  var url = input.value.trim();
  
  if (!url || (url.indexOf('http://') !== 0 && url.indexOf('https://') !== 0)) {
    setStatus('error', '✗ Enter a valid URL starting with http:// or https://');
    return;
  }
  
  var btn = document.getElementById('archiveBtn');
  btn.disabled = true;
  btn.textContent = '...';
  document.getElementById('proofCard').classList.remove('visible');
  document.getElementById('status').className = 'status';
  
  showProgress();
  setStep(1, 'active');

  // Simulate step progression (actual work happens server-side)
  setTimeout(function() { setStep(1, 'done'); setStep(2, 'active'); }, 2000);
  setTimeout(function() { setStep(2, 'done'); setStep(3, 'active'); }, 4000);
  setTimeout(function() { setStep(3, 'done'); setStep(4, 'active'); }, 8000);

  fetch(API + '/api/archive', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: url })
  })
  .then(function(res) { return res.json().then(function(data) { return { ok: res.ok, data: data }; }); })
  .then(function(result) {
    if (!result.ok) {
      setStep(1, 'error');
      setStatus('error', '✗ ' + (result.data.error || 'Archive failed'));
      return;
    }
    
    // Mark all steps done
    for (var i = 1; i <= 4; i++) setStep(i, 'done');
    
    setStatus('success', '✓ Archived permanently on Walrus. Proof minted on Sui.');
    showProof(result.data.proof);
    loadRecent();
  })
  .catch(function(err) {
    setStatus('error', '✗ Network error: ' + err.message);
    resetSteps();
  })
  .finally(function() {
    btn.disabled = false;
    btn.textContent = 'Archive';
  });
}

function loadRecent() {
  fetch(API + '/api/recent')
  .then(function(res) { return res.json(); })
  .then(function(data) {
    var list = document.getElementById('recentList');
    var count = document.getElementById('recentCount');
    
    count.textContent = data.length + ' archived';
    
    if (data.length === 0) {
      list.innerHTML = '<div class="empty-state"><span>No archives yet — paste a URL above to begin</span></div>';
      return;
    }
    
    var html = '';
    for (var i = 0; i < data.length; i++) {
      var p = data[i];
      var time = new Date(p.archivedAt * 1000);
      var timeStr = time.toLocaleDateString() + ' ' + time.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
      html += '<div class="recent-item">';
      html += '<span class="url">' + (p.title || p.url) + '</span>';
      html += '<span class="meta">' + timeStr + '</span>';
      html += '</div>';
    }
    list.innerHTML = html;
  })
  .catch(function() {});
}

// Enter key
document.getElementById('urlInput').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') doArchive();
});

// Load recent on page load
loadRecent();

// Load NFT count from health
(function() {
  fetch(API + '/api/health')
  .then(function(res) { return res.json(); })
  .then(function(data) {
    var el = document.getElementById('nftCount');
    if (el) el.textContent = data.archives || 0;
  })
  .catch(function() {});
})();
