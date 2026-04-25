/*--------------------------------------------------------------------------*\
 * index.js
 * Interacciones:
 * - Galería de imágenes con cambio de fuentes (WebP/JPG).
 * - Sistema de Lightbox para visualización ampliada.
 * - Slider de videos con auto-reproducción al hover.
 * - Gestión completa de Carrito de Compras.
 * - Accordion para FAQs y validación de formulario de pago.
 * Estructura:
 * - Constantes, Variables, Funciones y Eventos.
\*--------------------------------------------------------------------------*/

// Galería de detalles del producto
(function () {
    /**
     * Inicialización de la galería de detalles del producto.
     */
    document.addEventListener('DOMContentLoaded', () => {
        // --- Variables ---
        
        /** @constant {HTMLElement} mainDisplay */
        const mainDisplay = document.getElementById('main-display');

        /** @constant {HTMLElement} mainSource */
        const mainSource = document.getElementById('main-source');

        /** @constant {HTMLElement} mainSourceImg */
        const mainSourceImg = document.getElementById('main-source-img');

        /** @constant {NodeList} thumbs */
        const thumbs = document.querySelectorAll('.product-detail__thumb');

        if (!mainDisplay || !mainSource) return;

        /**
         * Asignación de evento click a cada miniatura para actualizar imagen principal.
         * @param {Event} click - Evento de usuario al seleccionar miniatura.
         */
        thumbs.forEach(thumb => {
            thumb.addEventListener('click', function () {
                const imgInside = this.querySelector('img');
                const sourceInside = this.querySelector('source');
                
                if (imgInside) {
                    const nuevaRutaJpg = imgInside.src;
                    const nuevaRutaWebp = sourceInside ? sourceInside.srcset : "";

                    mainDisplay.style.opacity = '0';

                    setTimeout(() => {
                        if (nuevaRutaWebp) {
                            mainSource.srcset = nuevaRutaWebp;
                        }
                        mainDisplay.src = nuevaRutaJpg;
                        mainDisplay.style.opacity = '1';
                    }, 250);

                    thumbs.forEach(t => t.classList.remove('product-detail__thumb--active'));
                    this.classList.add('product-detail__thumb--active');
                }
            });
        });
    });
})();

// Lightbox de imagen principal
(function () {
    document.addEventListener('DOMContentLoaded', () => {
        // --- Variables ---
        
        /** @constant {HTMLElement} mainDisplay */
        const mainDisplay = document.getElementById('main-display');

        /** @constant {HTMLElement} mainSource */
        const mainSource = document.getElementById('main-source');

        /** @constant {NodeList} thumbs */
        const thumbs = document.querySelectorAll('.product-detail__thumb');

        /** @constant {HTMLElement} lightbox */
        const lightbox = document.getElementById('lightbox');

        /** @constant {HTMLElement} lightboxImg */
        const lightboxImg = document.getElementById('lightbox-image');

        /** @constant {HTMLElement} closeBtn */
        const closeBtn = document.getElementById('lightbox-close');

        /** @constant {HTMLElement} backdrop */
        const backdrop = document.getElementById('lightbox-backdrop');

        if (!mainDisplay) return;

        /**
         * Gestión de apertura de Lightbox al hacer click en la imagen principal.
         */
        mainDisplay.addEventListener('click', () => {
            if (lightbox && lightboxImg) {
                lightboxImg.src = mainDisplay.src;
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });

        /**
         * Función que cierra el Lightbox y restaura el scroll del body.
         */
        const cerrarLightbox = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        };

        if (closeBtn) closeBtn.addEventListener('click', cerrarLightbox);
        if (backdrop) backdrop.addEventListener('click', cerrarLightbox);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                cerrarLightbox();
            }
        });
    });
})();
 
// Slider de videos con auto-reproducción al hover
document.addEventListener('DOMContentLoaded', () => {
    // --- Variables ---
    
    /** @constant {NodeList} cards */
    const cards = document.querySelectorAll('.video-card');

    /**
     * Control de reproducción de video basado en el movimiento del ratón.
     */
    cards.forEach(card => {
        const video = card.querySelector('video');

        card.addEventListener('mouseenter', () => {
            cards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            video.play().catch(error => console.log("Auto-play bloqueado"));
        });

        card.addEventListener('mouseleave', () => {
            video.pause();
            video.currentTime = 0;
        });

        card.addEventListener('click', () => {
            video.paused ? video.play() : video.pause();
        });
    });
});

// Carrito de Compras
(function () {
    // --- Variables de Estado ---
    
    /** @let {Array} carrito */
    let carrito = JSON.parse(localStorage.getItem('thera_cart')) || [];

    document.addEventListener('DOMContentLoaded', () => {
        actualizarBadge();

        if (document.querySelector('.cart__items')) {
            renderizarCarrito();
        }

        // --- Eventos ---
        
        /** @constant {NodeList} btnsAdd */
        const btnsAdd = document.querySelectorAll('.js-add-to-cart');
        
        btnsAdd.forEach(btn => {
            btn.addEventListener('click', () => {
                const nombre = btn.getAttribute('data-nombre');
                const precio = parseFloat(btn.getAttribute('data-precio'));
                const imagen = btn.getAttribute('data-imagen');
                agregarAlCarrito(nombre, precio, imagen);
            });
        });

        /** @constant {HTMLElement} qtyContainer */
        const qtyContainer = document.querySelector('.product-detail__quantity-control');
        
        if (qtyContainer) {
            const btnMenos = qtyContainer.querySelector('button:first-child');
            const btnMas = qtyContainer.querySelector('button:last-child');
            const qtyVal = qtyContainer.querySelector('.product-detail__qty-val');

            btnMenos.addEventListener('click', () => {
                let current = parseInt(qtyVal.innerText);
                if (current > 1) qtyVal.innerText = current - 1;
            });

            btnMas.addEventListener('click', () => {
                let current = parseInt(qtyVal.innerText);
                qtyVal.innerText = current + 1;
            });
        }
    });

    /**
     * Agrega un nuevo item al estado del carrito y lo persiste.
     */
    function agregarAlCarrito(nombre, precio, imagen) {
        const qtyElement = document.querySelector('.product-detail__qty-val');
        const cantidadAAnadir = qtyElement ? parseInt(qtyElement.innerText) : 1;
        const existe = carrito.find(item => item.nombre === nombre);

        if (existe) {
            existe.cantidad += cantidadAAnadir;
        } else {
            carrito.push({ nombre, precio, imagen, cantidad: cantidadAAnadir });
        }

        guardarYActualizar();
        mostrarNotificacion(`¡${cantidadAAnadir} x ${nombre} añadido!`);
        if (qtyElement) qtyElement.innerText = "1";
    }

    /**
     * Sincroniza el estado del carrito con el LocalStorage.
     */
    function guardarYActualizar() {
        localStorage.setItem('thera_cart', JSON.stringify(carrito));
        actualizarBadge();
    }

    /**
     * Actualiza los contadores visuales de la interfaz.
     */
    function actualizarBadge() {
        const badges = document.querySelectorAll('.cart-badge');
        const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        badges.forEach(badge => {
            badge.innerText = totalItems;
        });
    }

    /**
     * Renderiza los elementos del carrito en el DOM.
     */
    function renderizarCarrito() {
        const contenedor = document.querySelector('.cart__items');
        const tituloContador = document.querySelector('.cart__title span');
        if (!contenedor) return;

        contenedor.innerHTML = '';

        if (carrito.length === 0) {
            contenedor.innerHTML = '<p class="cart__empty">Tu carrito está vacío</p>';
            actualizarTotales(0);
            if (tituloContador) tituloContador.innerText = '(0 artículos)';
            return;
        }

        let subtotal = 0;
        carrito.forEach((item, index) => {
            const totalPorProducto = item.precio * item.cantidad;
            subtotal += totalPorProducto;

            contenedor.innerHTML += `
                <article class="cart-item">
                    <a href="producto.html">
                        <picture class="cart-item__image-wrapper">
                            <img src="${item.imagen}" alt="${item.nombre}" class="cart-item__image">
                        </picture>
                    </a>
                    <div class="cart-item__details">
                        <h2 class="cart-item__name">${item.nombre}</h2>
                        <p class="cart-item__meta">Tamaño: 490ml</p>
                        <button class="cart-item__remove" onclick="eliminarDelCarrito(${index})">Eliminar</button>
                    </div>
                    <div class="cart-item__quantity">
                        <button class="cart-item__qty-btn" onclick="cambiarCantidad(${index}, -1)">-</button>
                        <span class="cart-item__qty-num">${item.cantidad}</span>
                        <button class="cart-item__qty-btn" onclick="cambiarCantidad(${index}, 1)">+</button>
                    </div>
                    <div class="cart-item__price">${totalPorProducto.toFixed(2)} €</div>
                </article>
            `;
        });

        if (tituloContador) tituloContador.innerText = `(${carrito.length} artículos)`;
        actualizarTotales(subtotal);
    }

    /**
     * Actualiza los valores del resumen de compra en el HTML existente.
     */
    function actualizarTotales(subtotal) {
        // Seleccionamos los contenedores de precio en el Aside basándonos en tus clases
        const subtotalElement = document.querySelector('.cart-summary__row span:last-child');
        const totalElement = document.querySelector('.cart-summary__total span:last-child');

        if (subtotalElement && totalElement) {
            const subtotalTxt = subtotal.toFixed(2) + ' €';
            subtotalElement.innerText = subtotalTxt;
            totalElement.innerText = subtotalTxt; // Aquí puedes sumar envío si lo deseas
        }
    }

    /**
     * Crea y muestra un aviso visual temporal al usuario.
     */
    function mostrarNotificacion(mensaje) {
        const toast = document.createElement('div');
        toast.className = 'cart-notification';
        toast.innerText = mensaje;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('cart-notification--hide');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }

    // Funciones globales para los onclick del HTML renderizado
    window.eliminarDelCarrito = (index) => {
        carrito.splice(index, 1);
        guardarYActualizar();
        renderizarCarrito();
    };

    window.cambiarCantidad = (index, valor) => {
        carrito[index].cantidad += valor;
        if (carrito[index].cantidad < 1) carrito[index].cantidad = 1;
        guardarYActualizar();
        renderizarCarrito();
    };
})();

// Eventos para Accordion de FAQs
(function () {
    // --- Variables ---
    
    /** @constant {NodeList} items */
    const items = document.querySelectorAll(".questions__item");

    /**
     * Aplica la clase activa al item del accordion clickeado.
     */
    items.forEach(item => {
        const title = item.querySelector(".questions__item--title");
        title.addEventListener("click", () => {
            items.forEach(el => {
                if (el !== item) el.classList.remove("active");
            });
            item.classList.toggle("active");
        });
    });
})();

// Sección de código para formulario de pago y validación de tarjeta
(function () {
    // --- Variables de captura y visualización ---
    
    /** @constant {HTMLElement} inputNumber */
    const inputNumber = document.querySelector('.card-form__input-number');

    /** @constant {HTMLElement} inputHolder */
    const inputHolder = document.querySelector('.card-form__input-holder');

    /** @constant {HTMLElement} selectMonth */
    const selectMonth = document.querySelector('.card-form__select-month');

    /** @constant {HTMLElement} selectYear */
    const selectYear = document.querySelector('.card-form__select-year');

    /** @constant {HTMLElement} inputCVV */
    const inputCVV = document.querySelector('.card-form__input-cvv');
    
    /** @constant {HTMLElement} creditCardNumber */
    const creditCardNumber = document.querySelector('.credit-card__number');

    /** @constant {HTMLElement} creditCardHolder */
    const creditCardHolder = document.querySelector('.credit-card__holder-name');

    /** @constant {HTMLElement} creditCardMonth */
    const creditCardMonth = document.querySelector('.credit-card__exp-month');

    /** @constant {HTMLElement} creditCardYear */
    const creditCardYear = document.querySelector('.credit-card__exp-year');

    /** @constant {HTMLElement} creditCardFront */
    const creditCardFront = document.querySelector('.credit-card__front');

    /** @constant {HTMLElement} creditCardBack */
    const creditCardBack = document.querySelector('.credit-card__back');

    /** @constant {HTMLElement} creditCardCVV */
    const creditCardCVV = document.querySelector('.credit-card__cvv-display');

    /** @constant {HTMLElement} inputTarjeta - Selección por ID para validación estricta */
    const inputTarjeta = document.getElementById('cardNumber');

    /** @constant {HTMLElement} inputCVVId - Selección por ID para validación estricta */
    const inputCVVId = document.getElementById('cardCVV');

    /**
     * Vinculación de entradas de formulario con la vista previa de tarjeta de crédito.
     * @param {Event} oninput - Siempre que asignamos un valor debemos comentarlo.
     */
    if (inputNumber && creditCardNumber) {
        inputNumber.oninput = () => {
            creditCardNumber.innerText = inputNumber.value;
        }
    }

    if (inputHolder && creditCardHolder) {
        inputHolder.oninput = () => {
            creditCardHolder.innerText = inputHolder.value;
        }
    }

    if (selectMonth && creditCardMonth) {
        selectMonth.oninput = () => {
            creditCardMonth.innerText = selectMonth.value;
        }
    }

    if (selectYear && creditCardYear) {
        selectYear.oninput = () => {
            creditCardYear.innerText = selectYear.value.slice(2);
        }
    }

    /**
     * Función que aplica una transformación a la imagen (voltear tarjeta).
     * @param {Event} mouseenter - Gira la tarjeta para mostrar el CVV.
     * @param {Event} mouseleave - Regresa la tarjeta al frente.
     */
    if (inputCVV && creditCardFront && creditCardBack) {
        inputCVV.onmouseenter = () => {
            creditCardFront.style.transform = 'perspective(1000px) rotateY(-180deg)';
            creditCardBack.style.transform = 'perspective(1000px) rotateY(0deg)';
        }

        inputCVV.onmouseleave = () => {
            creditCardFront.style.transform = 'perspective(1000px) rotateY(0deg)';
            creditCardBack.style.transform = 'perspective(1000px) rotateY(180deg)';
        }
    }

    if (inputCVV && creditCardCVV) {
        inputCVV.oninput = () => {
            creditCardCVV.innerText = inputCVV.value;
        }
    }

    /**
     * Validaciones estrictas de longitud de caracteres.
     */
    if (inputTarjeta) {
        inputTarjeta.addEventListener('input', (e) => {
            let valor = e.target.value;
            if (valor.length > 16) {
                e.target.value = valor.slice(0, 16);
            }
        });
    }

    if (inputCVVId) {
        inputCVVId.addEventListener('input', (e) => {
            let valor = e.target.value;
            if (valor.length > 3) {
                e.target.value = valor.slice(0, 3);
            }
        });
    }
})();