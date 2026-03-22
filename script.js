/* ============================================================
   QR Generator — script.js
   ============================================================ */

// ── Referencias al DOM ──────────────────────────────────────
const input      = document.getElementById('url-input');
const btnGen     = document.getElementById('btn-generate');
const result     = document.getElementById('result-container');
const qrCanvas   = document.getElementById('qr-canvas');
const urlDisplay = document.getElementById('url-display');
const qrSize     = document.getElementById('qr-size');
const qrColor    = document.getElementById('qr-color');
const colorHex   = document.getElementById('color-hex-display');
const errorMsg   = document.getElementById('error-msg');
const toast      = document.getElementById('toast');
const toastMsg   = document.getElementById('toast-msg');

let qrInstance = null;

// ── Sincronizar color picker con texto hex ───────────────────
qrColor.addEventListener('input', () => {
  colorHex.textContent = qrColor.value.toUpperCase();
});

// ── Generar QR al presionar Enter ───────────────────────────
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') generateQR();
});

// ── Generar QR al hacer click ────────────────────────────────
btnGen.addEventListener('click', generateQR);

// ── Función principal: generar QR ───────────────────────────
function generateQR() {
  const url = input.value.trim();

  // Limpiar error previo
  errorMsg.classList.remove('visible');

  // Validar input vacío
  if (!url) {
    errorMsg.textContent = 'Por favor ingresá una URL o texto válido.';
    errorMsg.classList.add('visible');
    shakeInput();
    return;
  }

  // Estado de carga
  btnGen.classList.add('loading');
  btnGen.textContent = 'Generando';

  setTimeout(() => {
    // Limpiar QR previo
    qrCanvas.innerHTML = '';
    if (qrInstance) {
      qrInstance.clear();
      qrInstance = null;
    }

    const size  = parseInt(qrSize.value);
    const color = qrColor.value;

    // Generar nuevo QR
    try {
      qrInstance = new QRCode(qrCanvas, {
        text:         url,
        width:        size,
        height:       size,
        colorDark:    color,
        colorLight:   '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
      });
    } catch (e) {
      errorMsg.textContent = 'No se pudo generar el QR. Verificá el texto ingresado.';
      errorMsg.classList.add('visible');
      btnGen.classList.remove('loading');
      btnGen.textContent = 'Generar QR';
      return;
    }

    // Mostrar URL truncada en preview
    urlDisplay.textContent = url.length > 48 ? url.slice(0, 48) + '…' : url;

    // Mostrar resultado con animación (re-trigger)
    result.classList.remove('visible');
    void result.offsetWidth; // forzar reflow para re-animar
    result.classList.add('visible');

    // Restaurar botón
    btnGen.classList.remove('loading');
    btnGen.textContent = 'Regenerar QR';

    // Scroll suave al resultado
    setTimeout(() => {
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);

  }, 400);
}

// ── Animación shake en input inválido ───────────────────────
function shakeInput() {
  input.style.animation = 'none';
  void input.offsetWidth;
  input.style.animation = 'shake 0.4s ease';
}

// ── Descargar PNG ────────────────────────────────────────────
document.getElementById('btn-png').addEventListener('click', () => {
  const canvas = qrCanvas.querySelector('canvas');
  if (!canvas) { showToast('Generá un QR primero'); return; }

  const url  = input.value.trim();
  const slug = url.replace(/https?:\/\//, '').replace(/[^a-z0-9]/gi, '-').slice(0, 30) || 'qr';

  const link    = document.createElement('a');
  link.download = `qr-${slug}.png`;
  link.href     = canvas.toDataURL('image/png');
  link.click();

  showToast('PNG descargado ✓');
});

// ── Descargar SVG ────────────────────────────────────────────
document.getElementById('btn-svg').addEventListener('click', () => {
  const canvas = qrCanvas.querySelector('canvas');
  if (!canvas) { showToast('Generá un QR primero'); return; }

  const url     = input.value.trim();
  const slug    = url.replace(/https?:\/\//, '').replace(/[^a-z0-9]/gi, '-').slice(0, 30) || 'qr';
  const size    = parseInt(qrSize.value);
  const dataURL = canvas.toDataURL('image/png');

  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <image href="${dataURL}" width="${size}" height="${size}"/>
</svg>`;

  const blob    = new Blob([svgContent], { type: 'image/svg+xml' });
  const link    = document.createElement('a');
  link.download = `qr-${slug}.svg`;
  link.href     = URL.createObjectURL(blob);
  link.click();

  showToast('SVG descargado ✓');
});

// ── Copiar URL al portapapeles ───────────────────────────────
document.getElementById('btn-copy').addEventListener('click', () => {
  const url = input.value.trim();
  if (!url) { showToast('No hay URL para copiar'); return; }

  navigator.clipboard.writeText(url).then(() => {
    showToast('URL copiada al portapapeles ✓');
  });
});

// ── Mostrar toast de notificación ───────────────────────────
function showToast(msg) {
  toastMsg.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3000);
}
