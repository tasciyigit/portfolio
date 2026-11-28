// Modal açma fonksiyonu
let previousFocus = null;

function openModal(modalId) {
    var modal = document.getElementById(modalId);
    if (modal) {
        previousFocus = document.activeElement;
        modal.style.display = "block";
        modal.setAttribute("aria-hidden", "false");
        // Sayfanın arkasının kaymasını engelle
        document.body.style.overflow = "hidden";
        const closeButton = modal.querySelector('.close-btn');
        if (closeButton) closeButton.focus();
    }
}

// Modal kapama fonksiyonu
function closeModal(modalId) {
    var modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = "none";
        modal.setAttribute("aria-hidden", "true");
        // Kaydırmayı geri aç
        const anotherModalIsOpen = [...document.querySelectorAll('.modal')]
            .some(item => item.style.display === "block");
        document.body.style.overflow = anotherModalIsOpen ? "hidden" : "auto";
        if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    }
}

// Kullanıcı modalın dışına (siyah alana) tıklarsa kapat
window.addEventListener('click', function (event) {
    if (event.target.classList.contains('modal')) {
        closeModal(event.target.id);
    }
});

window.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const openModalElement = [...document.querySelectorAll('.modal')]
        .find(item => item.style.display === "block");
    if (openModalElement) closeModal(openModalElement.id);

    const lightbox = document.getElementById('imgLightbox');
    if (lightbox && lightbox.style.display === "block") {
        lightbox.style.display = "none";
        document.body.style.overflow = "auto";
    }
});

// Kopyalama Butonlarını Ekleme Fonksiyonu
function addCopyButtons() {
    // Sayfadaki tüm kod bloklarını (pre içindeki code) değil, direkt pre'leri seçelim
    const preBlocks = document.querySelectorAll('pre');

    preBlocks.forEach(pre => {
        // Eğer zaten buton varsa ekleme
        if (pre.querySelector('.copy-btn')) return;

        // Kopyalama butonu oluştur
        const button = document.createElement('button');
        button.className = 'copy-btn';
        button.innerHTML = '<i class="fas fa-copy"></i> Kopyala';

        // Butona tıklama olayı ekle
        button.addEventListener('click', () => {
            const code = pre.querySelector('code');
            if (!code) return; // Code etiketi yoksa çık

            const textToCopy = code.innerText; // Sadece metni al

            navigator.clipboard.writeText(textToCopy).then(() => {
                // Başarılı kopyalama animasyonu
                const originalText = button.innerHTML;
                button.innerHTML = '<i class="fas fa-check"></i> Kopyalandı!';
                button.style.backgroundColor = '#4CAF50'; // Yeşil renk

                setTimeout(() => {
                    button.innerHTML = originalText;
                    button.style.backgroundColor = '#00d2be'; // Orijinal renk
                }, 2000);
            }).catch(err => {
                console.error('Kopyalama hatası:', err);
                button.innerText = 'Hata!';
            });
        });

        // Butonu pre bloğuna ekle
        pre.appendChild(button);
    });
}

// Sayfa yüklendiğinde butonları ve lightbox'ı ekle
document.addEventListener('DOMContentLoaded', () => {
    addCopyButtons();
    setupLightbox();
    loadWifiCode();
});

// Lightbox Kurulum Fonksiyonu
function setupLightbox() {
    // Lightbox HTML'ini oluşturup body'ye ekleyelim (Eğer yoksa)
    if (!document.getElementById('imgLightbox')) {
        const lightboxHTML = `
            <div id="imgLightbox" class="lightbox">
                <span class="lightbox-close">&times;</span>
                <img class="lightbox-content" id="lightboxImg">
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', lightboxHTML);
    }

    const lightbox = document.getElementById('imgLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const closeBtn = document.querySelector('.lightbox-close');

    // Kapatma butonu
    closeBtn.onclick = function () {
        lightbox.style.display = "none";
        document.body.style.overflow = "auto";
    }

    // Lightbox dışına tıklayınca kapatma
    lightbox.onclick = function (e) {
        if (e.target === lightbox) {
            lightbox.style.display = "none";
            document.body.style.overflow = "auto";
        }
    }

    // Tüm içerik resimlerini seç (schema-container içindekiler veya genel img'ler)
    // Şimdilik .schema-container img diyelim, isterseniz tüm .modal-content img yapabiliriz
    const images = document.querySelectorAll('.schema-container img');

    images.forEach(img => {
        img.addEventListener('click', function () {
            lightbox.style.display = "block";
            lightboxImg.src = this.src;
            // Alt metni (alt attribute) caption olarak ekleyebiliriz isterseniz
            document.body.style.overflow = "hidden";
        });
    });
}

// Internetsiz Mesajlaşma Cihazı C++ kodunu harici dosyadan yükle
function loadWifiCode() {
    const codeEl = document.getElementById('wifi-code');
    if (!codeEl) return;

    fetch('internetsiz_mesajlasma.cpp.txt')
        .then(response => {
            if (!response.ok) throw new Error('Dosya okunamıyor');
            return response.text();
        })
        .then(text => {
            // HTML yorumları / tagleri çalışmasın diye sadece metin olarak yaz
            codeEl.textContent = text;
            // Yeni içerik için kopyalama butonu ekleyelim
            addCopyButtons();
        })
        .catch(() => {
            codeEl.textContent = '// Kod yüklenemedi. "internetsiz_mesajlasma.cpp.txt" dosyasını klasöre koyduğundan emin ol.';
        });
}
