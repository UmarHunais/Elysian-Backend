// ============================================
// ELYSIAN JOURNEYS - MAIN JAVASCRIPT (Supabase-enhanced)
// Newsletter and Contact handlers now save to Supabase.
// All other functionality unchanged.
// ============================================

import { supabaseClient } from './supabase-config.js';

// Currency Exchange Rates (static for demonstration)
const exchangeRates = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    LKR: 305.50
};

const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    LKR: '₨'
};

export let currentCurrency = 'USD';

// ===== LOADING SCREEN =====
window.addEventListener('load', () => {
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
    }, 2000);
});

// ===== NAVIGATION =====
const mainNav = document.getElementById('mainNav');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navLinks = document.querySelector('.nav-links');

// Scroll effect for navigation
window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        mainNav.classList.add('scrolled');
    } else {
        mainNav.classList.remove('scrolled');
    }
});

// ===== AUTH NAVBAR STATE =====
function updateNavbarAuth() {
    const sessionStr = localStorage.getItem('elysianSession');
    const navLinksContainer = document.querySelector('.nav-links');
    if (!navLinksContainer) return;

    // Find the login link (more robust matching)
    const authLinks = Array.from(navLinksContainer.querySelectorAll('a')).filter(a => {
        const href = a.getAttribute('href') || '';
        return href.includes('auth.html') || a.textContent.trim().toLowerCase() === 'login';
    });
    
    if (sessionStr) {
        const session = JSON.parse(sessionStr);
        
        authLinks.forEach(link => {
            // Replace Login with Logout
            link.textContent = 'Logout';
            link.href = '#';
            link.classList.add('auth-logout-link');
            
            // Re-add event listener after clearing old ones
            link.onclick = (e) => {
                e.preventDefault();
                logout();
            };

            // Add Admin link if user is admin
            if (session.role === 'admin' && !document.querySelector('.nav-admin-link')) {
                const adminLink = document.createElement('a');
                adminLink.href = 'admin.html';
                adminLink.className = 'nav-link nav-admin-link';
                adminLink.textContent = 'Admin';
                link.parentNode.insertBefore(adminLink, link);
            }
        });
    } else {
        // Ensure it says Login if logged out
        authLinks.forEach(link => {
            link.textContent = 'Login';
            link.href = 'auth.html';
            link.classList.remove('auth-logout-link');
            link.onclick = null;
        });
        const adminLinks = document.querySelectorAll('.nav-admin-link');
        adminLinks.forEach(l => l.remove());
    }
}

function logout() {
    localStorage.removeItem('elysianSession');
    showNotification('Logged out successfully');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Mobile menu toggle
if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileMenuToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
        });
    });
}

// ===== CURRENCY SELECTOR =====
const currencySelect = document.getElementById('currencySelect');

if (currencySelect) {
    currencySelect.addEventListener('change', (e) => {
        currentCurrency = e.target.value;
        updateAllPrices();
    });
}

function updateAllPrices() {
    const priceElements = document.querySelectorAll('.price');
    priceElements.forEach(element => {
        const basePrice = parseFloat(element.getAttribute('data-base-price'));
        if (!isNaN(basePrice)) {
            const convertedPrice = convertPrice(basePrice, currentCurrency);
            element.textContent = formatPrice(convertedPrice, currentCurrency);
        }
    });
}

export function convertPrice(price, currency) {
    return price * exchangeRates[currency];
}

export function formatPrice(price, currency) {
    const symbol = currencySymbols[currency];
    const formatted = Math.round(price).toLocaleString();
    return `${symbol}${formatted}`;
}

// ===== SCROLL ANIMATIONS =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            
            if (entry.target.querySelector('[data-count]')) {
                animateCounter(entry.target.querySelector('[data-count]'));
            }
        }
    });
}, observerOptions);

document.querySelectorAll('[data-animate]').forEach(element => {
    observer.observe(element);
});

// ===== COUNTER ANIMATION =====
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const updateCounter = () => {
        current += step;
        if (current < target) {
            element.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };

    updateCounter();
}

// ===== TESTIMONIALS SLIDER =====
const testimonialsTrack = document.getElementById('testimonialsTrack');
const testimonialsPrev = document.getElementById('testimonialsPrev');
const testimonialsNext = document.getElementById('testimonialsNext');
const testimonialsDots = document.getElementById('testimonialsDots');

if (testimonialsTrack) {
    const testimonials = testimonialsTrack.querySelectorAll('.testimonial-card');
    let currentIndex = 0;

    testimonials.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('slider-dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        testimonialsDots.appendChild(dot);
    });

    function goToSlide(index) {
        currentIndex = index;
        testimonialsTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
        updateDots();
    }

    function updateDots() {
        document.querySelectorAll('.slider-dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }

    testimonialsPrev.addEventListener('click', () => {
        currentIndex = currentIndex > 0 ? currentIndex - 1 : testimonials.length - 1;
        goToSlide(currentIndex);
    });

    testimonialsNext.addEventListener('click', () => {
        currentIndex = currentIndex < testimonials.length - 1 ? currentIndex + 1 : 0;
        goToSlide(currentIndex);
    });

    setInterval(() => {
        currentIndex = currentIndex < testimonials.length - 1 ? currentIndex + 1 : 0;
        goToSlide(currentIndex);
    }, 5000);
}

// ===== NEWSLETTER FORM — SUPABASE =====
const newsletterForms = document.querySelectorAll('#newsletterForm');

newsletterForms.forEach(form => {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        const email = emailInput ? emailInput.value.trim() : '';

        if (!email) return;

        try {
            const { error } = await supabaseClient
                .from('newsletter_subscribers')
                .insert({ email: email.toLowerCase() });

            if (error) {
                // Unique constraint violation = already subscribed
                if (error.code === '23505') {
                    showNotification("You're already subscribed! Thank you.");
                } else {
                    showNotification('Subscription failed. Please try again.');
                }
                return;
            }

            showNotification('Success! You\'ve been subscribed to our newsletter.');
            form.reset();
        } catch (err) {
            showNotification('Subscription failed. Please try again.');
        }
    });
});

// ===== CONTACT FORM — SUPABASE =====
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const firstName = document.getElementById('contactFirstName')?.value?.trim() || '';
        const lastName  = document.getElementById('contactLastName')?.value?.trim() || '';
        const email     = document.getElementById('contactEmail')?.value?.trim() || '';
        const phone     = document.getElementById('contactPhone')?.value?.trim() || '';
        const subject   = document.getElementById('contactSubject')?.value?.trim() || '';
        const message   = document.getElementById('contactMessage')?.value?.trim() || '';

        try {
            const { error } = await supabaseClient
                .from('contact_messages')
                .insert({
                    first_name: firstName,
                    last_name:  lastName,
                    email:      email,
                    phone:      phone,
                    subject:    subject,
                    message:    message,
                    status:     'unread'
                });

            if (error) {
                showNotification('Failed to send message. Please try again.');
                return;
            }

            showNotification('Thank you! Your message has been sent. We\'ll get back to you soon.');
            contactForm.reset();
        } catch (err) {
            showNotification('Failed to send message. Please try again.');
        }
    });
}

// ===== NOTIFICATION SYSTEM =====
export function showNotification(message, duration = 3000) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 2rem;
        background: #0a1628;
        color: white;
        padding: 1.5rem 2rem;
        border-radius: 10px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-family: 'Montserrat', sans-serif;
        max-width: 320px;
        border-left: 3px solid #c9a961;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(400px); opacity: 0; }
            to   { transform: translateX(0);     opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0);     opacity: 1; }
            to   { transform: translateX(400px); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
            style.remove();
        }, 300);
    }, duration);
}

// Make showNotification globally available (needed by booking.js)
window.showNotification = showNotification;

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ===== LAZY LOADING IMAGES =====
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.opacity = '0';
                img.style.transition = 'opacity 0.5s ease';
                
                img.onload = () => {
                    img.style.opacity = '1';
                };
                
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Initialize prices and auth on page load
document.addEventListener('DOMContentLoaded', () => {
    updateAllPrices();
    updateNavbarAuth();
});
