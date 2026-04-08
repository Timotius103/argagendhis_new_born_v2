// ===================== NAVBAR SCROLL =====================
window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
});

// ===================== FADE UP ON SCROLL =====================
const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

// ===================== COUNTER ANIMATION =====================
function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const step = Math.ceil(target / 50);
    const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current;
        if (current >= target) clearInterval(timer);
    }, 30);
}
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            document.querySelectorAll('.counter').forEach(animateCounter);
            counterObserver.disconnect();
        }
    });
}, { threshold: 0.5 });
const heroSection = document.querySelector('#hero');
if (heroSection) counterObserver.observe(heroSection);

// ===================== SITEPLAN TOOLTIP =====================
const tooltip = document.getElementById('plot-tooltip');
let tooltipVisible = false;
let currentPlotId = null;

const statusConfig = {
    available: { label: 'Tersedia', color: '#2ECC71', bg: 'rgba(46,204,113,.15)' },
    indent: { label: 'Indent / Booking', color: '#F39C12', bg: 'rgba(243,156,18,.15)' },
    sold: { label: 'Terjual', color: '#E74C3C', bg: 'rgba(231,76,60,.15)' }
};

let countAvailable = 0, countIndent = 0, countSold = 0, countTotal = 0;
document.querySelectorAll('.plot').forEach(plot => {
    const st = plot.dataset.status;
    countTotal++;
    if (st === 'available') countAvailable++;
    else if (st === 'indent') countIndent++;
    else if (st === 'sold') countSold++;
});
document.getElementById('count-available').textContent = countAvailable;
document.getElementById('count-indent').textContent = countIndent;
document.getElementById('count-sold').textContent = countSold;
document.getElementById('count-total').textContent = countTotal;

function showTooltip(plot, x, y) {
    const id = plot.dataset.id;
    const status = plot.dataset.status;
    const sc = statusConfig[status];

    document.getElementById('tt-type').textContent = plot.dataset.type;
    document.getElementById('tt-name').textContent = `Kapling ${id}`;
    document.getElementById('tt-price').textContent = plot.dataset.price;
    const badge = document.getElementById('tt-status');
    badge.textContent = sc.label;
    badge.style.background = sc.bg;
    badge.style.color = sc.color;
    badge.style.border = `1px solid ${sc.color}`;

    document.getElementById('tt-lt').textContent = plot.dataset.lt + ' m²';
    document.getElementById('tt-lb').textContent = plot.dataset.lb + ' m²';
    document.getElementById('tt-kt').textContent = plot.dataset.kt + ' Kamar';
    document.getElementById('tt-km').textContent = plot.dataset.km + ' Kamar';
    document.getElementById('tt-carport').textContent = plot.dataset.carport + ' Unit';

    const btn = document.getElementById('tt-btn');
    if (status === 'sold') {
        btn.textContent = '✗ Unit Sudah Terjual';
        btn.style.background = '#555';
        btn.style.cursor = 'default';
        btn.onclick = null;
    } else {
        btn.textContent = status === 'indent' ? 'Masuk Waiting List →' : 'Pesan Kapling Ini →';
        btn.style.background = '';
        btn.style.cursor = 'pointer';
        btn.onclick = () => openOrderModal(plot.dataset.type + ' — Kapling ' + id, plot.dataset.price);
    }

    positionTooltip(x, y);
    tooltip.classList.add('visible');
}

function positionTooltip(x, y) {
    const tw = 310, th = 280;
    const vw = window.innerWidth, vh = window.innerHeight;
    let left = x + 16, top = y - 40;
    if (left + tw > vw - 20) left = x - tw - 16;
    if (top + th > vh - 20) top = vh - th - 20;
    if (top < 80) top = 80;
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
}

document.querySelectorAll('.plot').forEach(plot => {
    plot.addEventListener('mouseenter', (e) => {
        currentPlotId = plot.dataset.id;
        showTooltip(plot, e.clientX, e.clientY);
    });
    plot.addEventListener('mousemove', (e) => {
        positionTooltip(e.clientX, e.clientY);
    });
    plot.addEventListener('mouseleave', () => {
        currentPlotId = null;
        tooltip.classList.remove('visible');
    });
    plot.addEventListener('click', (e) => {
        const status = plot.dataset.status;
        if (status !== 'sold') {
            openOrderModal(plot.dataset.type + ' — Kapling ' + plot.dataset.id, plot.dataset.price);
        }
    });
});

// Touch support for mobile
document.querySelectorAll('.plot').forEach(plot => {
    plot.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        showTooltip(plot, touch.clientX, touch.clientY);
        tooltip.style.pointerEvents = 'all';
    });
});
document.addEventListener('touchstart', (e) => {
    if (!e.target.closest('.plot') && !e.target.closest('#plot-tooltip')) {
        tooltip.classList.remove('visible');
    }
});

// ===================== PRODUCT FILTER =====================
document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.dataset.filter;
        document.querySelectorAll('.product-item').forEach(item => {
            if (filter === 'all' || item.dataset.type === filter) {
                item.style.display = '';
                item.style.animation = 'fadeIn .4s ease';
            } else {
                item.style.display = 'none';
            }
        });
    });
});

// ===================== ORDER MODAL =====================
let orderModal;
window.addEventListener('DOMContentLoaded', () => {
    orderModal = new bootstrap.Modal(document.getElementById('orderModal'));
});

function openOrderModal(unit, price) {
    document.getElementById('modal-unit-name').textContent = unit;
    document.getElementById('modal-unit-price').textContent = price;
    orderModal.show();
}

function sendWhatsApp() {
    const name = document.getElementById('order-name').value.trim();
    const phone = document.getElementById('order-phone').value.trim();
    const email = document.getElementById('order-email').value.trim();
    const payment = document.getElementById('order-payment').value;
    const msg = document.getElementById('order-msg').value.trim();
    const unit = document.getElementById('modal-unit-name').textContent;
    const price = document.getElementById('modal-unit-price').textContent;

    if (!name || !phone) {
        alert('Mohon lengkapi nama dan nomor WhatsApp Anda');
        return;
    }

    const text = `Halo Admin Argagendhis Residence! 🏠\n\n` +
        `Saya tertarik dengan unit berikut:\n` +
        `• Unit: ${unit}\n` +
        `• Harga: ${price}\n` +
        `• Pembayaran: ${payment || 'Belum ditentukan'}\n\n` +
        `Data saya:\n` +
        `• Nama: ${name}\n` +
        `• No. WA: ${phone}\n` +
        (email ? `• Email: ${email}\n` : '') +
        (msg ? `\nPesan: ${msg}` : '') +
        `\n\nMohon informasi lebih lanjut. Terima kasih!`;

    window.open(`https://wa.me/6281234567890?text=${encodeURIComponent(text)}`, '_blank');
    orderModal.hide();
}

// ===================== COUNTDOWN TIMER =====================
function updateCountdown() {
    const target = new Date('2025-06-30T23:59:59');
    const now = new Date();
    const diff = target - now;

    if (diff <= 0) {
        ['cd-days', 'cd-hours', 'cd-mins', 'cd-secs'].forEach(id => document.getElementById(id).textContent = '00');
        return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);