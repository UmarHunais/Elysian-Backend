import { formatPrice, currentCurrency } from './script.js';


const tours = [
    {
        id: 1,
        name: "Mediterranean Luxury Cruise",
        destination: "Greece & Italy",
        duration: "12 Days / 11 Nights",
        difficulty: "easy",
        rating: 5,
        description: "Experience the ultimate Mediterranean journey aboard a luxury yacht, exploring hidden coves and ancient ports.",
        image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=2070",
        price: 6800,
        badge: "Premium"
    },
    {
        id: 2,
        name: "Safari & Coastal Paradise",
        destination: "Kenya & Tanzania",
        duration: "14 Days / 13 Nights",
        difficulty: "moderate",
        rating: 5,
        description: "Witness the Great Migration, track the Big Five, and relax on Zanzibar's pristine beaches.",
        image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=2068",
        price: 7500,
        badge: "Adventure"
    },
    {
        id: 3,
        name: "Japanese Cultural Immersion",
        destination: "Tokyo, Kyoto & Osaka",
        duration: "10 Days / 9 Nights",
        difficulty: "easy",
        rating: 5,
        description: "From neon-lit streets to serene temples, discover the perfect blend of tradition and innovation.",
        image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=2070",
        price: 5200
    },
    {
        id: 4,
        name: "Nordic Northern Lights",
        destination: "Norway & Iceland",
        duration: "8 Days / 7 Nights",
        difficulty: "moderate",
        rating: 4,
        description: "Chase the Aurora Borealis across dramatic fjords and volcanic landscapes.",
        image: "https://images.unsplash.com/photo-1579033461380-adb47c3eb938?q=80&w=2086",
        price: 4900,
        badge: "Seasonal"
    },
    {
        id: 5,
        name: "Himalayan Luxury Trek",
        destination: "Nepal & Bhutan",
        duration: "15 Days / 14 Nights",
        difficulty: "challenging",
        rating: 5,
        description: "Trek through ancient monasteries and stay in luxury lodges with breathtaking mountain views.",
        image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2071",
        price: 8200,
        badge: "Exclusive"
    },
    {
        id: 6,
        name: "Caribbean Island Hopping",
        destination: "Caribbean Islands",
        duration: "9 Days / 8 Nights",
        difficulty: "easy",
        rating: 4,
        description: "Explore pristine beaches, vibrant cultures, and crystal-clear waters across multiple islands.",
        image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=80&w=2070",
        price: 4300
    },
    {
        id: 7,
        name: "South American Discovery",
        destination: "Peru & Argentina",
        duration: "13 Days / 12 Nights",
        difficulty: "moderate",
        rating: 5,
        description: "From Machu Picchu to Patagonia, experience the diverse wonders of South America.",
        image: "https://images.unsplash.com/photo-1526392060635-9d6019884377?q=80&w=2070",
        price: 6500
    },
    {
        id: 8,
        name: "Australian Outback & Reef",
        destination: "Australia",
        duration: "11 Days / 10 Nights",
        difficulty: "moderate",
        rating: 5,
        description: "Explore the Great Barrier Reef, Outback deserts, and cosmopolitan cities.",
        image: "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?q=80&w=2030",
        price: 7100,
        badge: "Popular"
    }
];

const toursGrid = document.getElementById('toursGrid');

function renderTours() {
    tours.forEach((tour, index) => {
        const card = document.createElement('div');
        card.classList.add('tour-card');
        card.style.animationDelay = `${index * 0.1}s`;

        const difficultyClass = `difficulty-${tour.difficulty}`;
        const stars = '★'.repeat(tour.rating) + '☆'.repeat(5 - tour.rating);

        card.innerHTML = `
            <div class="tour-image">
                ${tour.badge ? `<div class="tour-badge">${tour.badge}</div>` : ''}
                <div class="difficulty-badge ${difficultyClass}">${tour.difficulty.charAt(0).toUpperCase() + tour.difficulty.slice(1)}</div>
                <img src="${tour.image}" alt="${tour.name}" loading="lazy">
            </div>
            <div class="tour-info">
                <div class="rating-stars">
                    ${stars.split('').map(star => `<span class="star">${star}</span>`).join('')}
                </div>
                <h3 class="tour-title">${tour.name}</h3>
                <p class="tour-description">${tour.description}</p>
                <div class="tour-details">
                    <div class="tour-detail-item">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 0C5.24 0 3 2.24 3 5C3 8.5 8 14 8 14C8 14 13 8.5 13 5C13 2.24 10.76 0 8 0ZM8 6.75C7.17 6.75 6.5 6.08 6.5 5.25C6.5 4.42 7.17 3.75 8 3.75C8.83 3.75 9.5 4.42 9.5 5.25C9.5 6.08 8.83 6.75 8 6.75Z"/>
                        </svg>
                        <span>${tour.destination}</span>
                    </div>
                    <div class="tour-detail-item">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16ZM8 4C8.55228 4 9 4.44772 9 5V8H11C11.5523 8 12 8.44772 12 9C12 9.55228 11.5523 10 11 10H8C7.44772 10 7 9.55228 7 9V5C7 4.44772 7.44772 4 8 4Z"/>
                        </svg>
                        <span>${tour.duration}</span>
                    </div>
                </div>
                <div class="tour-footer">
                    <div>
                        <div class="tour-price">
                            <span class="price" data-base-price="${tour.price}">${formatPrice(tour.price, currentCurrency)}</span>
                        </div>
                        <div class="tour-price-label">per person</div>
                    </div>
                    <a href="booking.html" class="tour-book-btn">Book Now</a>
                </div>
            </div>
        `;

        toursGrid.appendChild(card);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderTours();
});
