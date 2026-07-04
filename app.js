// The Taste Masters Portal - Application Interactivity

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // 1. Initial Animations & Header Scroll Effects
    // ----------------------------------------------------
    setTimeout(() => {
        ['hero-sub', 'hero-title', 'hero-btns'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.classList.remove('opacity-0', 'translate-y-4');
                el.classList.add('opacity-100', 'translate-y-0');
            }
        });
    }, 100);

    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        if (header) {
            if (window.scrollY > 80) {
                header.classList.add('bg-surface/95', 'py-xs', 'shadow-2xl');
                header.classList.remove('py-base');
            } else {
                header.classList.remove('bg-surface/95', 'py-xs', 'shadow-2xl');
                header.classList.add('py-base');
            }
        }
    });

    // ----------------------------------------------------
    // 2. Mobile Navigation Drawer Controls
    // ----------------------------------------------------
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const navDrawer = document.getElementById('mobile-nav-drawer');
    const navBackdrop = document.getElementById('mobile-nav-backdrop');

    function openMobileDrawer() {
        navDrawer.classList.remove('translate-x-full');
        navBackdrop.classList.add('show');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    function closeMobileDrawer() {
        navDrawer.classList.add('translate-x-full');
        navBackdrop.classList.remove('show');
        document.body.style.overflow = ''; // Unlock background scroll
    }

    if (hamburgerBtn) hamburgerBtn.addEventListener('click', openMobileDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeMobileDrawer);
    if (navBackdrop) navBackdrop.addEventListener('click', closeMobileDrawer);

    // Close mobile drawer on navigation click
    document.querySelectorAll('#mobile-nav-drawer nav a').forEach(link => {
        link.addEventListener('click', closeMobileDrawer);
    });

    // ----------------------------------------------------
    // 3. Interactive Reservation Wizard State
    // ----------------------------------------------------
    const reservationState = {
        guests: '2',
        date: null, // Set dynamically
        dateFormatted: '',
        time: '7:30 PM',
        tableId: null,
        tableName: null,
        guestName: '',
        guestEmail: '',
        guestNotes: ''
    };

    // DOM Elements for Wizard Steps
    const progressStepText = document.getElementById('progress-step-text');
    const progressStepFrac = document.getElementById('progress-step-frac');
    const wizardProgress = document.getElementById('wizard-progress');
    const bookingIntro = document.getElementById('booking-intro');
    const bookingCard = document.getElementById('booking-card');

    const step1 = document.getElementById('step-1');
    const step2 = document.getElementById('step-2');
    const step3 = document.getElementById('step-3');
    const step4 = document.getElementById('step-4');

    // Dynamic Date Cards Builder
    const dateCardsScroll = document.getElementById('date-cards-scroll');
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    function buildDateSelector() {
        if (!dateCardsScroll) return;
        dateCardsScroll.innerHTML = '';
        
        const today = new Date();
        
        for (let i = 0; i < 7; i++) {
            const currentDate = new Date();
            currentDate.setDate(today.getDate() + i);
            
            const dayName = i === 0 ? 'TODAY' : days[currentDate.getDay()];
            const dateNum = currentDate.getDate();
            const monthName = months[currentDate.getMonth()];
            
            const dateISO = currentDate.toISOString().split('T')[0];
            const dateLabel = `${days[currentDate.getDay()]}, ${monthName} ${dateNum}`;

            const card = document.createElement('div');
            card.className = `date-card flex flex-col justify-center items-center ${i === 0 ? 'active' : ''}`;
            card.setAttribute('data-date', dateISO);
            card.setAttribute('data-label', dateLabel);
            
            card.innerHTML = `
                <span class="text-[9px] font-label-caps text-on-surface-variant date-day tracking-wider">${dayName}</span>
                <span class="text-headline-sm text-white font-bold my-xs date-num">${dateNum}</span>
                <span class="text-[9px] font-label-caps text-on-surface-variant tracking-wider">${monthName}</span>
            `;

            if (i === 0) {
                reservationState.date = dateISO;
                reservationState.dateFormatted = dateLabel;
            }

            card.addEventListener('click', () => {
                document.querySelectorAll('.date-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                reservationState.date = dateISO;
                reservationState.dateFormatted = dateLabel;
            });

            dateCardsScroll.appendChild(card);
        }
    }

    buildDateSelector();

    // Guest Count Selector
    document.querySelectorAll('.guest-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.guest-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            reservationState.guests = btn.getAttribute('data-value');
        });
    });

    // Time Slots Selector
    document.querySelectorAll('.time-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            reservationState.time = btn.getAttribute('data-value');
        });
    });

    // Step 1 to Step 2 Transition
    const toStep2Btn = document.getElementById('to-step-2');
    const toStep3Btn = document.getElementById('to-step-3');
    const backToStep1Btn = document.getElementById('back-to-step-1');
    const backToStep2Btn = document.getElementById('back-to-step-2');

    if (toStep2Btn) {
        toStep2Btn.addEventListener('click', () => {
            step1.classList.add('hidden');
            step2.classList.remove('hidden');
            progressStepText.innerText = 'Step 2: Choose Your Table Location';
            progressStepFrac.innerText = '2 of 3';
        });
    }

    // Seating Layout Selection
    const selectedTableTxt = document.getElementById('selected-table-txt');
    document.querySelectorAll('.table-map-node').forEach(node => {
        node.addEventListener('click', () => {
            if (node.disabled) return;
            
            document.querySelectorAll('.table-map-node').forEach(n => n.classList.remove('selected'));
            node.classList.add('selected');
            
            reservationState.tableId = node.getAttribute('data-id');
            reservationState.tableName = node.getAttribute('data-label');
            
            if (selectedTableTxt) {
                selectedTableTxt.innerText = `${reservationState.tableName} (Max ${node.getAttribute('data-capacity')} Guests)`;
                selectedTableTxt.classList.remove('text-on-surface-variant');
                selectedTableTxt.classList.add('text-primary', 'font-bold');
            }
            
            if (toStep3Btn) toStep3Btn.removeAttribute('disabled');
        });
    });

    // Step 2 to Step 3 Transition
    if (toStep3Btn) {
        toStep3Btn.addEventListener('click', () => {
            step2.classList.add('hidden');
            step3.classList.remove('hidden');
            progressStepText.innerText = 'Step 3: Confirm Details';
            progressStepFrac.innerText = '3 of 3';

            // Bind summaries
            document.getElementById('summary-date').innerText = reservationState.dateFormatted;
            document.getElementById('summary-guests-time').innerText = `${reservationState.guests} Guests at ${reservationState.time}`;
            document.getElementById('summary-table').innerText = reservationState.tableName;
        });
    }

    // Back Buttons Handler
    if (backToStep1Btn) {
        backToStep1Btn.addEventListener('click', () => {
            step2.classList.add('hidden');
            step1.classList.remove('hidden');
            progressStepText.innerText = 'Step 1: Choose Party & Time';
            progressStepFrac.innerText = '1 of 3';
        });
    }

    if (backToStep2Btn) {
        backToStep2Btn.addEventListener('click', () => {
            step3.classList.add('hidden');
            step2.classList.remove('hidden');
            progressStepText.innerText = 'Step 2: Choose Your Table Location';
            progressStepFrac.innerText = '2 of 3';
        });
    }

    // Confirm Booking Form Submit Handler
    const confirmBookingBtn = document.getElementById('confirm-booking-btn');
    const ticketPassElement = document.getElementById('ticket-pass-element');

    if (step3) {
        step3.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Set Loading state
            if (confirmBookingBtn) {
                confirmBookingBtn.disabled = true;
                confirmBookingBtn.innerText = 'SECURING TABLE...';
            }

            // Simulate Booking API call delay
            setTimeout(() => {
                reservationState.guestName = document.getElementById('guest-name').value;
                reservationState.guestEmail = document.getElementById('guest-email').value;

                // Hide step 3 structure and header progress details
                step3.classList.add('hidden');
                if (wizardProgress) wizardProgress.classList.add('hidden');
                if (bookingIntro) bookingIntro.classList.add('hidden');

                // Render golden ticket pass data
                const ticketCode = `TM-${Math.floor(1000 + Math.random() * 9000)}-X`;
                document.getElementById('ticket-guest-name').innerText = reservationState.guestName;
                document.getElementById('ticket-code').innerText = ticketCode;
                document.getElementById('ticket-datetime').innerText = `${reservationState.dateFormatted} @ ${reservationState.time}`;
                document.getElementById('ticket-table').innerText = `${reservationState.tableName} (${reservationState.tableId})`;

                // Show step 4 success page
                step4.classList.remove('hidden');
                
                // Trigger ticket animation lift
                setTimeout(() => {
                    if (ticketPassElement) {
                        ticketPassElement.classList.remove('opacity-0', 'translate-y-8');
                        ticketPassElement.classList.add('opacity-100', 'translate-y-0');
                    }
                }, 100);

            }, 1800);
        });
    }

    // Reset Wizard Handler
    const bookingResetBtn = document.getElementById('booking-reset-btn');
    if (bookingResetBtn) {
        bookingResetBtn.addEventListener('click', () => {
            // Reset state parameters
            reservationState.tableId = null;
            reservationState.tableName = null;
            reservationState.guestName = '';
            reservationState.guestEmail = '';
            reservationState.guestNotes = '';

            // Reset Input Values
            document.getElementById('guest-name').value = '';
            document.getElementById('guest-email').value = '';
            document.getElementById('guest-notes').value = '';

            // Reset table selections
            document.querySelectorAll('.table-map-node').forEach(n => n.classList.remove('selected'));
            if (selectedTableTxt) {
                selectedTableTxt.innerText = 'None (Please select)';
                selectedTableTxt.classList.remove('text-primary', 'font-bold');
                selectedTableTxt.classList.add('text-on-surface-variant');
            }
            if (toStep3Btn) toStep3Btn.setAttribute('disabled', 'true');

            // Reset Button states
            if (confirmBookingBtn) {
                confirmBookingBtn.disabled = false;
                confirmBookingBtn.innerText = 'CONFIRM RESERVATION';
            }

            // Hide/Show steps
            if (ticketPassElement) {
                ticketPassElement.classList.add('opacity-0', 'translate-y-8');
                ticketPassElement.classList.remove('opacity-100', 'translate-y-0');
            }
            step4.classList.add('hidden');
            step1.classList.remove('hidden');
            
            // Show Headers
            if (wizardProgress) wizardProgress.classList.remove('hidden');
            if (bookingIntro) bookingIntro.classList.remove('hidden');
            progressStepText.innerText = 'Step 1: Choose Party & Time';
            progressStepFrac.innerText = '1 of 3';

            // Rebuild date list
            buildDateSelector();
        });
    }
});
