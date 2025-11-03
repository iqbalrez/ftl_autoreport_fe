// Ganti URL API sesuai backend Flask temanmu
const API_URL = "https://fq25-report.vercel.app/api/sales/search";  // Endpoint baru untuk pencarian berdasarkan nama

const cariLaporanBtn = document.getElementById("cariLaporan");
const nameInput = document.getElementById("name");
const reportNameSelect = document.getElementById("report_name");
const tampilBtn = document.getElementById("tampilkan");
const container = document.getElementById("data-container");

// Fungsi untuk memuat opsi REPORT_NAME berdasarkan nama yang dimasukkan
async function loadReportNames(nama) {
  if (!nama) {
    alert("Masukkan nama terlebih dahulu!");
    return;
  }

  // Ambil data dari API untuk mendapatkan daftar REPORT_NAME yang tersedia
  const url = new URL(API_URL);
  url.search = new URLSearchParams({ name: nama }).toString();

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Status: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("Report names data:", data);  // Debugging: Check API response

    if (!data || data.length === 0) {
      alert("Tidak ada laporan ditemukan untuk nama tersebut.");
      return;
    }

    // Ambil semua REPORT_NAME yang unik
    const reportNames = [...new Set(data.map(item => item.REPORT_NAME))];

    // Memuat opsi ke dalam dropdown
    reportNameSelect.innerHTML = "<option value=''>Pilih Report</option>" + 
      reportNames.map(report => `<option value="${report}">${report}</option>`).join('');
    
    // Tampilkan dropdown dan tombol "Tampilkan Data"
    document.querySelector("label[for='report_name']").style.display = "inline";
    reportNameSelect.style.display = "inline-block";
    tampilBtn.style.display = "inline-block";
    
  } catch (error) {
    console.error("Error loading report names:", error);
    alert("Gagal mengambil daftar laporan.");
  }
}

cariLaporanBtn.addEventListener("click", () => {
  const nama = nameInput.value.trim();
  loadReportNames(nama);
});

tampilBtn.addEventListener("click", async () => {
  const nama = nameInput.value.trim();
  const reportName = reportNameSelect.value.trim();

  if (!nama || !reportName) {
    alert("Masukkan nama dan pilih report terlebih dahulu!");
    return;
  }

  container.innerHTML = "<p>Memuat data...</p>";

  // Susun URL GET dengan parameter wajib ?name=<nama>&report_name=<report_name>
  const url = new URL(API_URL);
  url.search = new URLSearchParams({ name: nama, report_name: reportName }).toString();

  // Opsional: timeout agar tidak ngegantung
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Accept": "application/json"
      },
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Status: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("Fetched data:", data);  // Debugging: Check fetched data
    renderTable(data);

    // Menampilkan data-container setelah data diterima
    container.style.display = 'block';

  } catch (error) {
    console.error("Error fetching data:", error);
    container.innerHTML = `
      <p style="color:red;">Gagal memuat data 😢</p>
      <pre>${escapeHTML(String(error))}</pre>
    `;
  } finally {
    clearTimeout(timeoutId);
  }
});

// Render data ke dalam elemen HTML
function renderTable(data) {
  if (!Array.isArray(data) || data.length === 0) {
    container.innerHTML = "<p>Data tidak ditemukan untuk nama dan report tersebut.</p>";
    return;
  }

  const report = data[0]; // Ambil data pertama (misalnya ada hanya satu objek)

  container.innerHTML = `
  <div class="report-header" style="display:flex; border-bottom: 5px solid #1E1E1E; padding-bottom:20px; margin-bottom:20px; width:100%;">
        <div class="report-logo" style="align-items: center; justify-content: center; display:flex; flex-direction:column; border-right: 5px solid #1E1E1E; padding:10px 40px;">
          <img src="logo.png" alt="Logo" style="height:100px;">
          <p style="padding:2px; background-color:#1E1E1E; color:white; text-align:center; width:100%; font-weight:bold;">FQ25</p>
        </div>

        <div style="text-align:center; flex-grow:1; padding: 0 40px; width:100%">
              <div id="report_title" style="background-color:#1E1E1E; color:white;">${report.REPORT_NAME}</div>
              <h1 style="line-height: 1.2;">SALES ASSOCIATE<br>PERSONAL REPORT</h1>
        </div>
      </div>

      <!-- Data penjualan akan ditampilkan di sini -->
      <div id="report-sales-section" style="display:grid; grid-template-columns: repeat(7, 1fr); gap:5px; margin-bottom:20px; width:100%">
        <div id="report-sales-info" style="grid-column: span 2; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px;">
          <div style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; width:100%; padding: 10px 0">${report.NAMA}</div>
          <div id="sales_percentage" style="background-color:#9B9A9A; color: white; flex-grow:1; width:100%; text-align:center;">${report.SALES_PERCENTAGE}</div>
        </div>
        
        <div id="sales-info" style="grid-column: span 4; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px;">
          <div id="sales" style="text-align:center; flex-grow:1; padding: 0 40px; width:100%">
            <div style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; padding: 5px 0">SALES</div>
            <div id="sales_value" style="background-color:#9B9A9A; color: white; padding: 5px 0">${report.SALES}</div>
          </div>
          <div id="sales-target" style="text-align:center; flex-grow:1; padding: 0 40px; width:100%">
            <div style="text-align:center; font-weight:bold; background-color:#E82739; color:white; padding: 5px 0">SALES TARGET</div>
            <div id="sales_target_value" style="background-color:#1E1E1E; color: white; padding: 5px 0">${report.SALES_TARGET}</div>
          </div>
        </div>

        <hr style="grid-column:span 7;">

        <div id="report-nps-info" style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px;">
          <div id="nps" style="text-align:center; flex-grow:1; padding: 0 40px; width:100%">
            <div style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; padding: 10px 0">NPS</div>
          </div>
          <div style="text-align:center; flex-grow:1; padding: 0 40px; width:100%">
            <div id="nps_value" style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; padding: 20px 0">${report.NPS}</div>
            <div id="nps_target_value" style="background-color:#E82739; color: white; padding: 20px 0">${report.NPS_TARGET}</div>
          </div>
        </div>

        <div id="report-mapclub-info" style="grid-column: span 2; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px;">
          <div id="mapclub" style="text-align:center; flex-grow:1;  padding: 0 40px; width:100%">
            <div style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; padding: 10px 0">MAP CLUB</div>
          </div>
          <div style="text-align:center; flex-grow:1;  padding: 0 40px; width:100%">
            <div id="mapclub_value" style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; padding: 20px 0">${report.MAPCLUB}</div>
            <div id="mapclub_target_value" style="background-color:#E82739; color: white; padding: 20px 0">${report.MAPCLUB_TARGET}</div>
          </div>
        </div>
        
        <div id="report-ea-info" style="grid-column: span 4; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px;">
          <div id="ea" style="text-align:center; flex-grow:1;  padding: 0 40px; width:100%">
            <div style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; padding: 10px 0">ENDLESS AISLE</div>
          </div>
          <div style="text-align:center; flex-grow:1;  padding: 0 40px; width:100%">
            <div id="ea_value" style="text-align:center; font-weight:bold; background-color:#1E1E1E; color:white; padding: 20px 0">${report.EA}</div>
            <div id="ea_target_value" style="background-color:#E82739; color: white; padding: 20px 0">${report.EA_TARGET}</div>
          </div>
        </div>

        <div id="report-target-info" style="grid-column: span 7; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px;">
          <div id="target" style="text-align:center; flex-grow:1;  padding: 0 40px; width:100%">
            <div style="text-align:center; font-weight:bold; background-color:#E82739; color:white; padding: 10px 0">TARGET</div>
          </div>
        </div>
      </div>
  `
}

// Function to escape HTML to prevent XSS
function escapeHTML(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
