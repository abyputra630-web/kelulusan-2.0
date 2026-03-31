function cekKelulusan() {
  var nisn = document.getElementById("nisn").value.trim();
  var hasil = document.getElementById("hasil");
  var tombol = document.getElementById("tombol");

  if (!nisn) {
    hasil.classList.remove("hidden");
    hasil.innerHTML = "<p style='color:red;'>Masukkan NISN dulu</p>";
    return;
  }

  tombol.disabled = true;
  tombol.innerText = "Memproses...";
  hasil.classList.remove("hidden");
  hasil.innerHTML = "<p>Loading...</p>"; 

  fetch("https://script.google.com/macros/s/AKfycbyIQBDr48cy2eOQTFSPb862zS9cQo64kSEM2Kg9evUzK6z-fp-xl5DqeVQkIbAAhHrndQ/exec?nisn=" + encodeURIComponent(nisn))
    .then(response => response.json())
    .then(data => {
      tombol.disabled = false;
      tombol.innerText = "Cek Kelulusan";

      if (data.error) {
        hasil.innerHTML = "<p style='color:red;'>Data tidak ditemukan</p>";
        Swal.fire({
        title: "Data Tidak Ditemukan!",
        text: "Silakan masukkan NISN yang valid.",
        icon: "error",
        timer: 1500,
        timerProgressBar: true,
        showConfirmButton: false
      });
      } else {
        var statusClass = data.status === "LULUS" ? "lulus" : "tidak";
      
        if (data.status === "LULUS") {

            hasil.innerHTML = `
  <div class="big-text success-text">🎉 SELAMAT! 🎉</div>
  <h3>${data.nama}</h3>
  <p>${data.kelas}</p>
  <p class="${statusClass}">${data.status}</p>
  <hr>
${buatProgress("Matematika", data.matematika)}
${buatProgress("Bahasa Indonesia", data.bahasaindonesia)}
${buatProgress("Bahasa Inggris", data.bahasainggris)}
${buatProgress("Informatika", data.informatika)}
${buatProgress("Fisika", data.fisika)}
<hr>
<p><b>Rata-rata: ${data.ratarata}</b></p>
<hr>
<canvas id="nilaiChart" height="200"></canvas>
  <button class="print-btn" onclick="cetak()">Cetak Hasil</button>
`;

setTimeout(() => {
  buatChart(data);
}, 100);

setTimeout(() => {
  document.querySelectorAll(".progress-fill").forEach(bar => {
    bar.style.width = bar.getAttribute("data-width") + "%";
  });
}, 100);
          confettiLulus();
        } else {

  hasil.innerHTML = `
  <div class="big-text fail-text">TETAP SEMANGAT 💪</div>
  <h3>${data.nama}</h3>
  <p>${data.kelas}</p>
  <p class="${statusClass}">${data.status}</p>
  <hr>
${buatProgress("Matematika", data.matematika)}
${buatProgress("Bahasa Indonesia", data.bahasaindonesia)}
${buatProgress("Bahasa Inggris", data.bahasainggris)}
${buatProgress("Informatika", data.informatika)}
${buatProgress("Fisika", data.fisika)}
<hr>
<p><b>Rata-rata: ${data.ratarata}</b></p>
<hr>
<canvas id="nilaiChart" height="200"></canvas>
  <button class="print-btn" onclick="cetak()">Cetak Hasil</button>
`;

setTimeout(() => {
  buatChart(data);
}, 100);

setTimeout(() => {
  document.querySelectorAll(".progress-fill").forEach(bar => {
    bar.style.width = bar.getAttribute("data-width") + "%";
  });
}, 100);

  // Shake setelah card muncul
  setTimeout(() => {
    hasil.classList.add("shake");

    setTimeout(() => {
      hasil.classList.remove("shake");
    }, 500);

  }, 100);
}
}
    
      
    })
    .catch(() => {
      tombol.disabled = false;
      tombol.innerText = "Cek Kelulusan";
      hasil.innerHTML = "<p style='color:red;'>Terjadi kesalahan</p>";
    });
}

function cetak() {
  window.print();
}

function confettiLulus() {
  var duration = 4 * 1000;
  var end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 7,
      spread: 120,
      startVelocity: 30,
      origin: { y: 0.6 }
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}

function buatProgress(label, nilai) {
  let warna = "#00ffcc"; // default hijau

  if (nilai < 75) {
    warna = "#ff4d6d"; // merah
  } else if (nilai < 85) {
    warna = "#ffd166"; // kuning
  }

  return `
    <div class="progress-group">
      <div class="progress-label">
        <span>${label}</span>
        <span>${nilai}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" data-width="${nilai}" style="background:${warna};"></div>
      </div>
    </div>
  `;
}

function buatChart(data) {
  const ctx = document.getElementById("nilaiChart").getContext("2d");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: [
        "Matematika",
        "B. Indonesia",
        "B. Inggris",
        "Informatika",
        "Fisika"
      ],
      datasets: [{
        label: "Nilai",
        data: [
          data.matematika,
          data.bahasaindonesia,
          data.bahasainggris,
          data.informatika,
          data.fisika
        ],
        backgroundColor: [
          "#00c6ff",
          "#667eea",
          "#764ba2",
          "#00ffcc",
          "#ff9966"
        ],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });
}