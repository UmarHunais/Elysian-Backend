import { formatPrice, currentCurrency } from './script.js';


const destinations = [
    {
        id: 1,
        name: "Santorini",
        country: "Greece",
        region: "europe",
        title: "Aegean Paradise",
        description: "Whitewashed villages perched on volcanic cliffs overlooking the azure Mediterranean Sea",
        image: "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?q=80&w=1974",
        duration: "7 Days",
        price: 3200,
        badge: "Popular"
    },
    {
        id: 2,
        name: "Tokyo",
        country: "Japan",
        region: "asia",
        title: "Neon Dreams",
        description: "Where ancient temples meet futuristic skylines in perfect harmony",
        image: "https://images.unsplash.com/photo-1480796927426-f609979314bd?q=80&w=2070",
        duration: "10 Days",
        price: 4800,
        badge: "Trending"
    },
    {
        id: 3,
        name: "Maldives",
        country: "Maldives",
        region: "asia",
        title: "Aquatic Serenity",
        description: "Private overwater villas surrounded by crystal-clear turquoise waters",
        image: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=2030",
        duration: "5 Days",
        price: 5500,
        badge: "Luxury"
    },
    {
        id: 4,
        name: "Paris",
        country: "France",
        region: "europe",
        title: "Eternal Romance",
        description: "The city of lights awaits with its timeless elegance and artistic soul",
        image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=2073",
        duration: "6 Days",
        price: 3800
    },
    {
        id: 5,
        name: "Bali",
        country: "Indonesia",
        region: "asia",
        title: "Island of Gods",
        description: "Tropical paradise with emerald rice terraces, ancient temples, and pristine beaches",
        image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=2038",
        duration: "8 Days",
        price: 2900,
        badge: "Popular"
    },
    {
        id: 6,
        name: "Dubai",
        country: "UAE",
        region: "asia",
        title: "Desert Opulence",
        description: "Ultra-modern metropolis where luxury knows no bounds",
        image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=2070",
        duration: "5 Days",
        price: 4200
    },
    {
        id: 7,
        name: "New York",
        country: "USA",
        region: "americas",
        title: "The City That Never Sleeps",
        description: "Iconic skylines, world-class museums, and the pulse of urban energy",
        image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=2070",
        duration: "6 Days",
        price: 3500
    },
    {
        id: 8,
        name: "Iceland",
        country: "Iceland",
        region: "europe",
        title: "Land of Fire & Ice",
        description: "Dramatic landscapes with glaciers, geysers, and the mesmerizing Northern Lights",
        image: "https://images.unsplash.com/photo-1504829857797-ddff29c27927?q=80&w=2070",
        duration: "7 Days",
        price: 4500,
        badge: "Adventure"
    },
    {
        id: 9,
        name: "Marrakech",
        country: "Morocco",
        region: "africa",
        title: "Exotic Medina",
        description: "Vibrant souks, stunning riads, and the magic of the Sahara Desert",
        image: "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?q=80&w=2067",
        duration: "6 Days",
        price: 2800
    },
    {
        id: 10,
        name: "Sydney",
        country: "Australia",
        region: "oceania",
        title: "Harbor City",
        description: "Iconic Opera House, stunning beaches, and cosmopolitan urban life",
        image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=2070",
        duration: "8 Days",
        price: 5200
    },
    {
        id: 11,
        name: "Rome",
        country: "Italy",
        region: "europe",
        title: "Eternal City",
        description: "Ancient ruins, Renaissance art, and mouthwatering Italian cuisine",
        image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?q=80&w=1996",
        duration: "7 Days",
        price: 3600
    },
    {
        id: 12,
        name: "Cape Town",
        country: "South Africa",
        region: "africa",
        title: "Mother City",
        description: "Stunning coastlines, Table Mountain, and world-class wine regions",
        image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?q=80&w=2071",
        duration: "9 Days",
        price: 4100,
        badge: "Wildlife"
    }
];

const destinationsGrid = document.getElementById('destinationsGrid');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');

let currentFilter = 'all';
let searchQuery = '';

// Initialize destinations
function renderDestinations() {
    const filtered = destinations.filter(dest => {
        const matchesFilter = currentFilter === 'all' || dest.region === currentFilter;
        const matchesSearch = dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            dest.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            dest.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    destinationsGrid.innerHTML = '';

    filtered.forEach((dest, index) => {
        const card = document.createElement('div');
        card.classList.add('destination-card');
        card.setAttribute('data-animate', '');
        card.style.animationDelay = `${index * 0.1}s`;

        card.innerHTML = `
            <div class="destination-image">
                ${dest.badge ? `<div class="destination-badge">${dest.badge}</div>` : ''}
                <img src="${dest.image}" alt="${dest.name}" loading="lazy">
                <div class="destination-overlay">
                    <a href="booking.html" class="overlay-link">Book Now</a>
                </div>
            </div>
            <div class="destination-info">
                <div class="destination-location">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 0C5.24 0 3 2.24 3 5C3 8.5 8 14 8 14C8 14 13 8.5 13 5C13 2.24 10.76 0 8 0ZM8 6.75C7.17 6.75 6.5 6.08 6.5 5.25C6.5 4.42 7.17 3.75 8 3.75C8.83 3.75 9.5 4.42 9.5 5.25C9.5 6.08 8.83 6.75 8 6.75Z" fill="currentColor"/>
                    </svg>
                    <span>${dest.name}, ${dest.country}</span>
                </div>
                <h3 class="destination-title">${dest.title}</h3>
                <p class="destination-description">${dest.description}</p>
                <div class="destination-meta">
                    <span class="meta-item">${dest.duration}</span>
                    <span class="meta-separator">•</span>
                    <span class="meta-item">From <span class="price" data-base-price="${dest.price}">${formatPrice(dest.price, currentCurrency)}</span></span>
                </div>
            </div>
        `;

        destinationsGrid.appendChild(card);

        // Trigger animation
        setTimeout(() => {
            card.classList.add('animate-in');
        }, 100);
    });

    // Re-observe for animations
    document.querySelectorAll('[data-animate]').forEach(element => {
        observer.observe(element);
    });
}

// Filter functionality
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentFilter = button.getAttribute('data-filter');
        renderDestinations();
    });
});

// Search functionality
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderDestinations();
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderDestinations();
});
