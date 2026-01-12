$(document).ready(function() {
    // 1. Ubacivanje HTML-a za Modal u body (da ga ima svaka strana)
    $('body').append(`
        <div id="custom-modal" class="modal-overlay">
            <div class="modal-box">
                <h3 id="modal-title">Uspešno!</h3>
                <p id="modal-message">Proizvod je dodat u korpu.</p>
                <button class="modal-btn" id="close-modal">U redu</button>
            </div>
        </div>
    `);

    // Zatvaranje modala na dugme
    $('#close-modal').click(function() {
        $('#custom-modal').fadeOut();
    });

    // Zatvaranje modala ako klikneš sa strane (na tamnu pozadinu)
    $('#custom-modal').click(function(e) {
        if (e.target.id === "custom-modal") {
            $(this).fadeOut();
        }
    });

    // --- Ostatak tvoje logike ---
    let path = window.location.pathname;
    let page = path.split("/").pop();
    let allProducts = [];

    updateCartBadge();

    // LOGIKA ZA POČETNU
    if (page === "index.html" || page === "") {
        loadProducts();

        $('.filter-btn').click(function() {
            $('.filter-btn').removeClass('active');
            $(this).addClass('active');
            let kategorija = $(this).data('filter');
            displayProducts(kategorija);
        });

        $(document).on('click', '.add-btn', function() {
            let proizvod = {
                id: $(this).data('id'),
                naziv: $(this).data('naziv'),
                cena: $(this).data('cena'),
                slika: $(this).data('slika')
            };
            addToCart(proizvod);
        });
    }

    // LOGIKA ZA KORPU
    if (page === "korpa.html") {
        renderCart();
        $('#clear-cart').click(clearCart);
        $('#checkout').click(checkout);
    }
    
    // Učitavanje JSON-a
    function loadProducts() {
        $.ajax({
            url: 'products.json', type: 'GET', dataType: 'json',
            success: function(data) {
                allProducts = data;
                displayProducts('sve');
            },
            error: function() { showModal("Greška", "Nije moguće učitati proizvode."); }
        });
    }

    function displayProducts(filter) {
        let container = $('#products-container');
        container.empty();
        $.each(allProducts, function(index, p) {
            if (filter === 'sve' || p.kategorija === filter) {
                let html = `
                    <div class="card">
                        <img src="${p.slika}" alt="${p.naziv}">
                        <div class="card-body">
                            <h3>${p.naziv}</h3>
                            <p>${p.opis}</p>
                            <div class="price">${p.cena} RSD</div>
                            <button class="add-btn" 
                                data-id="${p.id}" 
                                data-naziv="${p.naziv}" 
                                data-cena="${p.cena}" 
                                data-slika="${p.slika}">
                                Dodaj u korpu
                            </button>
                        </div>
                    </div>`;
                container.append(html);
            }
        });
    }


    // --- LOGIKA ZA KONTAKT FORMU ---
    $('#send-message').click(function() {
        // Uzimamo vrednosti iz polja
        let ime = $('#contact-name').val();
        let email = $('#contact-email').val();
        let poruka = $('#contact-text').val();

        // Provera da li je neko polje prazno
        if (ime === "" || email === "" || poruka === "") {
            // Pozivamo naš stilizovani modal sa greškom
            showModal("Greška!", "Molimo vas popunite sva polja pre slanja.");
            return; // Prekini funkciju ovde
        }

        // Ako je sve ok, prikazi uspeh
        showModal("Poruka je poslata!", "Hvala Vam, " + ime + ". Odgovorićemo vam uskoro na vašu email adresu.");

        // Isprazni polja da izgleda kao da je stvarno poslato
        $('#contact-name').val('');
        $('#contact-email').val('');
        $('#contact-text').val('');
    });
});

// --- FUNKCIJA ZA PRIKAZ MODALA (Umesto alerta) ---
function showModal(naslov, poruka) {
    $('#modal-title').text(naslov);
    $('#modal-message').text(poruka);
    $('#custom-modal').css('display', 'flex').hide().fadeIn(); // Flex za centriranje
}

// --- OSTALE FUNKCIJE ---
function addToCart(proizvod) {
    let korpa = JSON.parse(localStorage.getItem('korpa')) || [];
    korpa.push(proizvod);
    localStorage.setItem('korpa', JSON.stringify(korpa));
    updateCartBadge();
    
    // OVDE POZIVAMO NOVI POP-UP
    showModal("Odličan izbor!", "Proizvod '" + proizvod.naziv + "' je dodat u vašu korpu.");
}

function updateCartBadge() {
    let korpa = JSON.parse(localStorage.getItem('korpa')) || [];
    $('#cart-count').text(korpa.length);
}

function renderCart() {
    let korpa = JSON.parse(localStorage.getItem('korpa')) || [];
    let tbody = $('#cart-items');
    let total = 0;
    tbody.empty();

    if(korpa.length === 0) {
        tbody.html('<tr><td colspan="5" style="text-align:center; padding:20px;">Vaša korpa je prazna.</td></tr>');
        $('#total-price').text('0');
        return;
    }

    $.each(korpa, function(i, item) {
        total += item.cena;
        tbody.append(`
            <tr>
                <td><img src="${item.slika}" alt="${item.naziv}"></td>
                <td><strong>${item.naziv}</strong></td>
                <td>1 kom</td> <td>${item.cena} RSD</td>
                <td><button class="btn-remove" onclick="remItem(${i})">Ukloni 🗑️</button></td>
            </tr>
        `);
    });
    $('#total-price').text(total);
}

function remItem(index) {
    let korpa = JSON.parse(localStorage.getItem('korpa')) || [];
    korpa.splice(index, 1);
    localStorage.setItem('korpa', JSON.stringify(korpa));
    renderCart();
    updateCartBadge();
}

function clearCart() {
    localStorage.removeItem('korpa');
    renderCart();
    updateCartBadge();
    showModal("Korpa", "Vaša korpa je ispražnjena.");
}

function checkout() {
    showModal("Hvala na poverenju!", "Vaša porudžbina je uspešno primljena. Kontaktiraćemo vas uskoro.");
    localStorage.removeItem('korpa');
    renderCart();
    updateCartBadge();
}