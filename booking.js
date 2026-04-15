// ============================================
// BOOKING PAGE - JAVASCRIPT (Supabase-enhanced)
// Only the confirmBooking handler has been updated.
// All UI, steps, calendar, guest, and summary logic unchanged.
// ============================================

import { supabaseClient } from './supabase-config.js';
import { formatPrice, currentCurrency, showNotification } from './script.js';

// Sample tours data for booking
const bookingTours = [
    {
        id: 1,
        name: "Mediterranean Luxury Cruise",
        destination: "Greece & Italy",
        duration: "12 Days",
        price: 6800,
        image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=2070"
    },
    {
        id: 2,
        name: "Safari & Coastal Paradise",
        destination: "Kenya & Tanzania",
        duration: "14 Days",
        price: 7500,
        image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=2068"
    },
    {
        id: 3,
        name: "Japanese Cultural Immersion",
        destination: "Tokyo, Kyoto & Osaka",
        duration: "10 Days",
        price: 5200,
        image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=2070"
    }
];

// Booking state
let bookingState = {
    currentStep: 1,
    selectedTour: null,
    checkIn: null,
    checkOut: null,
    adults: 2,
    children: 0,
    infants: 0
};

// Auth Guard - Redirect to login if not authenticated
const sessionStr = localStorage.getItem('elysianSession');
if (!sessionStr) {
    window.location.href = 'auth.html?redirect=booking.html';
}
const session = JSON.parse(sessionStr);

// Calendar state
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let tourAvailability = []; // To store fetched availability data

// ===== STEP 1: RENDER TOURS =====
const toursSelectGrid = document.getElementById('toursSelectGrid');

function renderSelectTours() {
    bookingTours.forEach(tour => {
        const card = document.createElement('div');
        card.classList.add('tour-select-card');
        card.setAttribute('data-tour-id', tour.id);

        card.innerHTML = `
            <div class="tour-select-image">
                <img src="${tour.image}" alt="${tour.name}">
            </div>
            <div class="tour-select-info">
                <h3 class="tour-select-title">${tour.name}</h3>
                <p class="tour-select-duration">${tour.destination} • ${tour.duration}</p>
                <div class="tour-select-price">
                    <span class="price" data-base-price="${tour.price}">${formatPrice(tour.price, currentCurrency)}</span>
                    <span style="font-size: 1rem; font-weight: 400; color: var(--color-text-light);"> per person</span>
                </div>
            </div>
        `;

        card.addEventListener('click', () => {
            document.querySelectorAll('.tour-select-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            bookingState.selectedTour = tour;
            updateSummary();
        });

        toursSelectGrid.appendChild(card);
    });
}

// ===== CALENDAR FUNCTIONS =====
const calendarGrid = document.getElementById('calendarGrid');
const calendarMonth = document.getElementById('calendarMonth');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const selectedDatesEl = document.getElementById('selectedDates');

function renderCalendar() {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    calendarMonth.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    calendarGrid.innerHTML = '';

    // Day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const header = document.createElement('div');
        header.classList.add('calendar-day-header');
        header.textContent = day;
        calendarGrid.appendChild(header);
    });

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.classList.add('calendar-day', 'empty');
        calendarGrid.appendChild(emptyDay);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayEl = document.createElement('div');
        dayEl.classList.add('calendar-day');
        dayEl.textContent = day;

        const date = new Date(currentYear, currentMonth, day);
        const dateStr = date.toISOString().split('T')[0];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find availability for this date
        const avail = tourAvailability.find(a => a.date === dateStr);
        const slots = avail ? avail.slots : 5; // Default to 5 if not in DB

        if (date < today) {
            dayEl.classList.add('booked');
        } else if (slots === 0) {
            dayEl.classList.add('booked');
            dayEl.title = 'No rooms available';
            const soldOutLabel = document.createElement('span');
            soldOutLabel.style.cssText = 'font-size: 0.6rem; display: block; margin-top: -2px; color: #ef4444;';
            soldOutLabel.textContent = 'Full';
            dayEl.appendChild(soldOutLabel);
        } else {
            dayEl.classList.add('available');
            if (slots < 3) {
                const limitLabel = document.createElement('span');
                limitLabel.style.cssText = 'font-size: 0.6rem; display: block; margin-top: -2px; color: #f59e0b;';
                limitLabel.textContent = `${slots} left`;
                dayEl.appendChild(limitLabel);
            }
            dayEl.addEventListener('click', () => selectDate(day));
        }

        if (bookingState.checkIn && isSameDate(date, bookingState.checkIn)) {
            dayEl.classList.add('selected');
        }
        if (bookingState.checkOut && isSameDate(date, bookingState.checkOut)) {
            dayEl.classList.add('selected');
        }

        calendarGrid.appendChild(dayEl);
    }
}

// Fetch availability from Supabase
async function fetchAvailability() {
    if (!bookingState.selectedTour) return;

    try {
        const { data, error } = await supabaseClient
            .from('tour_availability')
            .select('date, slots')
            .eq('tour_id', bookingState.selectedTour.id)
            .gte('date', `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-01`)
            .lte('date', `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-31`);

        if (error) throw error;
        tourAvailability = data || [];
        renderCalendar();
    } catch (err) {
        console.warn('Could not fetch availability:', err);
        // Fallback to defaults
        tourAvailability = [];
        renderCalendar();
    }
}

function selectDate(day) {
    const selectedDate = new Date(currentYear, currentMonth, day);

    if (!bookingState.checkIn || (bookingState.checkIn && bookingState.checkOut)) {
        bookingState.checkIn = selectedDate;
        bookingState.checkOut = null;
    } else if (selectedDate > bookingState.checkIn) {
        bookingState.checkOut = selectedDate;
    } else {
        bookingState.checkIn = selectedDate;
        bookingState.checkOut = null;
    }

    renderCalendar();
    updateSelectedDates();
    updateSummary();
}

function updateSelectedDates() {
    if (bookingState.checkIn && bookingState.checkOut) {
        const checkInStr = formatDate(bookingState.checkIn);
        const checkOutStr = formatDate(bookingState.checkOut);
        const nights = Math.ceil((bookingState.checkOut - bookingState.checkIn) / (1000 * 60 * 60 * 24));
        
        selectedDatesEl.innerHTML = `
            <p><strong>Check-in:</strong> ${checkInStr}</p>
            <p><strong>Check-out:</strong> ${checkOutStr}</p>
            <p><strong>Duration:</strong> ${nights} night${nights > 1 ? 's' : ''}</p>
        `;
    } else if (bookingState.checkIn) {
        selectedDatesEl.innerHTML = `<p>Check-in: ${formatDate(bookingState.checkIn)}<br>Select check-out date</p>`;
    } else {
        selectedDatesEl.innerHTML = `<p>Select check-in and check-out dates</p>`;
    }
}

function isSameDate(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
}

function formatDate(date) {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

prevMonthBtn.addEventListener('click', async () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    await fetchAvailability();
});

nextMonthBtn.addEventListener('click', async () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    await fetchAvailability();
});

// ===== GUEST SELECTOR =====
const adultsCount = document.getElementById('adultsCount');
const childrenCount = document.getElementById('childrenCount');
const infantsCount = document.getElementById('infantsCount');

document.querySelectorAll('.guest-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        const type = btn.getAttribute('data-type');
        
        if (action === 'increase') {
            bookingState[type]++;
        } else if (action === 'decrease' && bookingState[type] > 0) {
            bookingState[type]--;
            if (type === 'adults' && bookingState[type] < 1) {
                bookingState[type] = 1;
            }
        }

        updateGuestCounts();
        updateSummary();
    });
});

function updateGuestCounts() {
    adultsCount.textContent = bookingState.adults;
    childrenCount.textContent = bookingState.children;
    infantsCount.textContent = bookingState.infants;
}

// ===== STEP NAVIGATION =====
function goToStep(step) {
    document.querySelectorAll('.booking-step').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.progress-step').forEach(s => s.classList.remove('active'));

    document.getElementById(`step${step}`).classList.add('active');
    document.querySelectorAll('.progress-step').forEach((s, index) => {
        if (index < step) s.classList.add('active');
    });

    bookingState.currentStep = step;

    if (step === 2) {
        fetchAvailability();
    }

    if (step === 3) {
        // Autofill personal details
        const formInputs = document.querySelectorAll('.booking-form .form-input');
        if (session && formInputs.length >= 4) {
            const names = session.fullName ? session.fullName.split(' ') : ['', ''];
            if (!formInputs[0].value) formInputs[0].value = names[0];
            if (!formInputs[1].value) formInputs[1].value = names.slice(1).join(' ');
            if (!formInputs[2].value) formInputs[2].value = session.email;
        }
    }

    if (step === 4) {
        generateFinalSummary();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Step 1 Next
document.getElementById('step1Next').addEventListener('click', () => {
    if (!bookingState.selectedTour) {
        showNotification('Please select a tour');
        return;
    }
    goToStep(2);
});

// Step 2 Navigation
document.getElementById('step2Back').addEventListener('click', () => goToStep(1));
document.getElementById('step2Next').addEventListener('click', () => {
    if (!bookingState.checkIn || !bookingState.checkOut) {
        showNotification('Please select check-in and check-out dates');
        return;
    }
    goToStep(3);
});

// Step 3 Navigation
document.getElementById('step3Back').addEventListener('click', () => goToStep(2));
document.getElementById('step3Next').addEventListener('click', () => {
    const form = document.querySelector('.booking-form');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    goToStep(4);
});

// Step 4 Navigation
document.getElementById('step4Back').addEventListener('click', () => goToStep(3));

// ===== CONFIRM BOOKING — SUPABASE INSERT =====
document.getElementById('confirmBooking').addEventListener('click', async () => {
    const btn = document.getElementById('confirmBooking');
    btn.disabled = true;
    btn.textContent = 'Processing…';

    try {
        // Collect form data from Step 3
        const formInputs = document.querySelectorAll('.booking-form .form-input');
        const firstName      = formInputs[0]?.value?.trim() || '';
        const lastName       = formInputs[1]?.value?.trim() || '';
        const email          = formInputs[2]?.value?.trim() || '';
        const phone          = formInputs[3]?.value?.trim() || '';
        const specialReqs    = document.querySelector('.booking-form .form-textarea')?.value?.trim() || '';

        // Price calculations
        const basePrice  = bookingState.selectedTour.price * bookingState.adults;
        const extraPrice = bookingState.children * (bookingState.selectedTour.price * 0.7);
        const serviceFee = (basePrice + extraPrice) * 0.05;
        const totalPrice = basePrice + extraPrice + serviceFee;

        // Generate booking reference: ELY- + 5 random alphanumeric chars
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const refSuffix = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        const bookingRef = `ELY-${refSuffix}`;

        // Format dates as ISO strings (YYYY-MM-DD)
        const toISODate = (d) => d ? d.toISOString().split('T')[0] : null;

        // Build booking payload
        const payload = {
            booking_ref:     bookingRef,
            tour_name:       bookingState.selectedTour.name,
            destination:     bookingState.selectedTour.destination,
            duration:        bookingState.selectedTour.duration,
            price_per_person: bookingState.selectedTour.price,
            check_in:        toISODate(bookingState.checkIn),
            check_out:       toISODate(bookingState.checkOut),
            adults:          bookingState.adults,
            children:        bookingState.children,
            infants:         bookingState.infants,
            base_price:      basePrice,
            extra_price:     extraPrice,
            service_fee:     serviceFee,
            total_price:     totalPrice,
            currency:        currentCurrency || 'USD',
            first_name:      firstName,
            last_name:       lastName,
            email:           email,
            phone:           phone,
            special_requests: specialReqs,
            status:          'confirmed'
        };

        // Attach user_id if logged in
        const session = JSON.parse(localStorage.getItem('elysianSession') || 'null');
        if (session && session.userId) {
            payload.user_id = session.userId;
        }

        // Insert into Supabase
        const { error } = await supabaseClient.from('bookings').insert(payload);

        if (error) {
            throw error;
        }

        // Success
        showNotification(`Booking confirmed! Reference: ${bookingRef}`, 5000);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);

    } catch (err) {
        console.error('Booking error:', err);
        showNotification('Booking failed. Please try again.');
        btn.disabled = false;
        btn.textContent = 'Confirm Booking';
    }
});

// ===== PRICE SUMMARY =====
function updateSummary() {
    const summaryTour = document.getElementById('summaryTour');
    const summaryDates = document.getElementById('summaryDates');
    const summaryGuests = document.getElementById('summaryGuests');
    const summaryBasePrice = document.getElementById('summaryBasePrice');
    const summaryExtraPrice = document.getElementById('summaryExtraPrice');
    const summaryFee = document.getElementById('summaryFee');
    const summaryTotal = document.getElementById('summaryTotal');

    if (bookingState.selectedTour) {
        summaryTour.textContent = bookingState.selectedTour.name;
    }

    if (bookingState.checkIn && bookingState.checkOut) {
        summaryDates.textContent = `${formatDate(bookingState.checkIn)} - ${formatDate(bookingState.checkOut)}`;
    } else {
        summaryDates.textContent = '-';
    }

    const totalGuests = bookingState.adults + bookingState.children + bookingState.infants;
    summaryGuests.textContent = `${totalGuests} guest${totalGuests > 1 ? 's' : ''}`;

    if (bookingState.selectedTour) {
        const basePrice = bookingState.selectedTour.price * bookingState.adults;
        const extraPrice = bookingState.children * (bookingState.selectedTour.price * 0.7);
        const fee = (basePrice + extraPrice) * 0.05;
        const total = basePrice + extraPrice + fee;

        summaryBasePrice.setAttribute('data-base-price', basePrice);
        summaryBasePrice.textContent = formatPrice(basePrice, currentCurrency);

        summaryExtraPrice.setAttribute('data-base-price', extraPrice);
        summaryExtraPrice.textContent = formatPrice(extraPrice, currentCurrency);

        summaryFee.setAttribute('data-base-price', fee);
        summaryFee.textContent = formatPrice(fee, currentCurrency);

        summaryTotal.setAttribute('data-base-price', total);
        summaryTotal.textContent = formatPrice(total, currentCurrency);
    }
}

function generateFinalSummary() {
    const bookingSummary = document.getElementById('bookingSummary');
    const totalGuests = bookingState.adults + bookingState.children + bookingState.infants;
    const basePrice = bookingState.selectedTour.price * bookingState.adults;
    const extraPrice = bookingState.children * (bookingState.selectedTour.price * 0.7);
    const fee = (basePrice + extraPrice) * 0.05;
    const total = basePrice + extraPrice + fee;

    bookingSummary.innerHTML = `
        <div class="summary-section">
            <h4>Tour Details</h4>
            <div class="summary-detail"><span>Tour Name</span><span>${bookingState.selectedTour.name}</span></div>
            <div class="summary-detail"><span>Destination</span><span>${bookingState.selectedTour.destination}</span></div>
            <div class="summary-detail"><span>Duration</span><span>${bookingState.selectedTour.duration}</span></div>
        </div>
        <div class="summary-section">
            <h4>Travel Dates</h4>
            <div class="summary-detail"><span>Check-in</span><span>${formatDate(bookingState.checkIn)}</span></div>
            <div class="summary-detail"><span>Check-out</span><span>${formatDate(bookingState.checkOut)}</span></div>
        </div>
        <div class="summary-section">
            <h4>Guests</h4>
            <div class="summary-detail"><span>Adults</span><span>${bookingState.adults}</span></div>
            <div class="summary-detail"><span>Children</span><span>${bookingState.children}</span></div>
            <div class="summary-detail"><span>Infants</span><span>${bookingState.infants}</span></div>
            <div class="summary-detail"><span>Total Guests</span><span>${totalGuests}</span></div>
        </div>
        <div class="summary-section">
            <h4>Payment Summary</h4>
            <div class="summary-detail"><span>Base Price</span><span class="price" data-base-price="${basePrice}">${formatPrice(basePrice, currentCurrency)}</span></div>
            <div class="summary-detail"><span>Additional Guests</span><span class="price" data-base-price="${extraPrice}">${formatPrice(extraPrice, currentCurrency)}</span></div>
            <div class="summary-detail"><span>Service Fee</span><span class="price" data-base-price="${fee}">${formatPrice(fee, currentCurrency)}</span></div>
            <div class="summary-detail" style="font-size: 1.25rem; font-weight: 700; margin-top: 1rem; padding-top: 1rem; border-top: 2px solid var(--color-border);">
                <span>Total Amount</span>
                <span class="price" data-base-price="${total}" style="color: var(--color-secondary);">${formatPrice(total, currentCurrency)}</span>
            </div>
        </div>
    `;
}

// Initialize
renderSelectTours();
updateGuestCounts();
updateSummary();
