/**
 * Online Coaching LP - JavaScript
 */

(function () {
    'use strict';

    // ============================================
    // Scroll Animation (Intersection Observer)
    // ============================================
    const initScrollAnimation = () => {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);

        const fadeElements = document.querySelectorAll('.fade-in');
        fadeElements.forEach(el => observer.observe(el));
    };

    // ============================================
    // Smooth Scroll
    // ============================================
    const initSmoothScroll = () => {
        const HEADER_OFFSET = 80;

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();

                const targetId = this.getAttribute('href');
                const target = document.querySelector(targetId);

                if (target) {
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - HEADER_OFFSET;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });

                    // Close mobile menu if open
                    closeMobileMenu();
                }
            });
        });
    };

    // ============================================
    // Mobile Navigation (Hamburger Menu)
    // ============================================
    const initMobileNav = () => {
        const hamburger = document.getElementById('hamburgerBtn');
        const navMobile = document.getElementById('navMobile');

        if (!hamburger || !navMobile) return;

        hamburger.addEventListener('click', () => {
            const isOpen = hamburger.classList.contains('open');

            if (isOpen) {
                closeMobileMenu();
            } else {
                hamburger.classList.add('open');
                hamburger.setAttribute('aria-expanded', 'true');
                navMobile.classList.add('open');
            }
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !navMobile.contains(e.target)) {
                closeMobileMenu();
            }
        });
    };

    // Close mobile menu helper
    const closeMobileMenu = () => {
        const hamburger = document.getElementById('hamburgerBtn');
        const navMobile = document.getElementById('navMobile');

        if (hamburger && navMobile) {
            hamburger.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
            navMobile.classList.remove('open');
        }
    };

    // ============================================
    // Modal Handler
    // ============================================
    const initModal = () => {
        const modal = document.getElementById('contactModal');
        const ctaButtons = document.querySelectorAll('.btn[data-action="cta"]');
        const closeButtons = modal.querySelectorAll('[data-modal-close]');
        const form = document.getElementById('contactForm');

        // Initialize datetime pickers
        initDateTimePickers();

        // Open modal
        const openModal = () => {
            modal.classList.add('open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');

            // Reset and reinitialize datetime pickers
            initDateTimePickers();

            // Focus first input
            setTimeout(() => {
                const firstInput = modal.querySelector('input');
                if (firstInput) firstInput.focus();
            }, 300);
        };

        // Close modal
        const closeModal = () => {
            modal.classList.remove('open');
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
        };

        // CTA button click
        ctaButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                openModal();
            });
        });

        // Close button click
        closeButtons.forEach(button => {
            button.addEventListener('click', closeModal);
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('open')) {
                closeModal();
            }
        });

        // Form submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get form data
            const formData = {
                name: form.name.value,
                email: form.email.value,
                content: form.content.value,
                datetime1: `${form.date1.value} ${form.time1.value}`,
                datetime2: `${form.date2.value} ${form.time2.value}`,
                datetime3: `${form.date3.value} ${form.time3.value}`
            };

            // Here you would send the data to your server
            console.log('Form submitted:', formData);

            // Show success message
            showSuccessMessage(modal);

            // Reset form
            form.reset();

            // Close modal after delay
            setTimeout(() => {
                closeModal();
                // Reset modal content after close animation
                setTimeout(() => {
                    resetModalContent(modal, form);
                }, 300);
            }, 2500);
        });
    };

    // ============================================
    // DateTime Picker Initialization
    // ============================================
    const initDateTimePickers = () => {
        const today = new Date();
        const todayStr = formatDateForInput(today);

        // Set up each date/time pair
        for (let i = 1; i <= 3; i++) {
            setupDateTimePicker(i, todayStr);
        }
    };

    // Setup individual date/time picker
    const setupDateTimePicker = (index, todayStr) => {
        const dateInput = document.getElementById(`date${index}`);
        const timeSelect = document.getElementById(`time${index}`);
        const dateBtn = document.querySelector(`[data-for="date${index}"]`);

        if (!dateInput || !timeSelect) return;

        // Set min date to today
        dateInput.min = todayStr;

        // Set max date to 2 weeks from today
        const maxDate = new Date();
        maxDate.setDate(maxDate.getDate() + 14);
        dateInput.max = formatDateForInput(maxDate);

        // Clear and reset
        dateInput.value = '';
        timeSelect.innerHTML = '<option value="">時間を選択</option>';
        timeSelect.disabled = true;

        // Reset button text
        if (dateBtn) {
            const dateText = dateBtn.querySelector('.date-text');
            if (dateText) {
                dateText.textContent = '日付を選択';
                dateText.classList.add('placeholder');
            }
        }

        // When date changes, update time options and button text
        dateInput.onchange = () => {
            updateTimeOptions(dateInput, timeSelect);
            // Re-query the button to get current reference
            const currentBtn = document.querySelector(`[data-for="date${index}"]`);
            updateDateButtonText(dateInput, currentBtn);
        };

        // Button click triggers date input
        if (dateBtn) {
            dateBtn.onclick = () => {
                dateInput.showPicker();
            };
        }
    };

    // Update date button text with formatted date
    const updateDateButtonText = (dateInput, dateBtn) => {
        if (!dateBtn) return;

        const dateText = dateBtn.querySelector('.date-text');
        if (!dateText) return;

        if (dateInput.value) {
            const formatted = formatDateJapanese(dateInput.value);
            dateText.textContent = formatted;
            dateText.classList.remove('placeholder');
        } else {
            dateText.textContent = '日付を選択';
            dateText.classList.add('placeholder');
        }
    };

    // Format date to Japanese style (12月13日(土))
    const formatDateJapanese = (dateStr) => {
        const date = new Date(dateStr);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        const weekday = weekdays[date.getDay()];
        return `${month}月${day}日(${weekday})`;
    };

    // Format date for input (YYYY-MM-DD)
    const formatDateForInput = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Update time select options based on selected date
    const updateTimeOptions = (dateInput, timeSelect) => {
        const selectedDate = dateInput.value;
        if (!selectedDate) {
            timeSelect.innerHTML = '<option value="">時間を選択</option>';
            timeSelect.disabled = true;
            return;
        }

        const now = new Date();
        const selected = new Date(selectedDate);
        const isToday = formatDateForInput(now) === selectedDate;

        // Generate time slots (9:00 - 22:30, 30-minute intervals)
        const timeSlots = [];
        for (let hour = 9; hour <= 22; hour++) {
            timeSlots.push(`${String(hour).padStart(2, '0')}:00`);
            if (hour < 22 || hour === 22) {
                timeSlots.push(`${String(hour).padStart(2, '0')}:30`);
            }
        }

        // Filter out past times if today
        let availableSlots = timeSlots;
        if (isToday) {
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();

            availableSlots = timeSlots.filter(slot => {
                const [slotHour, slotMinute] = slot.split(':').map(Number);
                if (slotHour > currentHour) return true;
                if (slotHour === currentHour && slotMinute > currentMinute) return true;
                return false;
            });
        }

        // Build options
        let optionsHTML = '<option value="">時間を選択</option>';
        availableSlots.forEach(slot => {
            const [hour, minute] = slot.split(':');
            const endHour = minute === '30' ? String(Number(hour) + 1).padStart(2, '0') : hour;
            const endMinute = minute === '30' ? '00' : '30';
            optionsHTML += `<option value="${slot}">${slot}〜${endHour}:${endMinute}</option>`;
        });

        timeSelect.innerHTML = optionsHTML;
        timeSelect.disabled = availableSlots.length === 0;

        if (availableSlots.length === 0) {
            timeSelect.innerHTML = '<option value="">本日の予約可能時間は終了しました</option>';
        }
    };

    // Show success message
    const showSuccessMessage = (modal) => {
        const container = modal.querySelector('.modal-container');
        const originalContent = container.innerHTML;

        container.innerHTML = `
            <div class="modal-success">
                <div class="success-icon">
                    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                        <circle cx="32" cy="32" r="30" stroke="#2C3E50" stroke-width="2"/>
                        <path d="M20 32L28 40L44 24" stroke="#2C3E50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                <h3>お申し込みありがとうございます</h3>
                <p>2営業日以内にメールにてご連絡いたします。<br>しばらくお待ちください。</p>
            </div>
        `;

        container.dataset.originalContent = originalContent;
    };

    // Reset modal content
    const resetModalContent = (modal, form) => {
        const container = modal.querySelector('.modal-container');
        if (container.dataset.originalContent) {
            container.innerHTML = container.dataset.originalContent;
            delete container.dataset.originalContent;

            // Re-initialize datetime pickers
            initDateTimePickers();

            // Re-attach form submit handler
            const newForm = modal.querySelector('#contactForm');
            if (newForm) {
                newForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const formData = {
                        name: newForm.name.value,
                        email: newForm.email.value,
                        content: newForm.content.value,
                        datetime1: `${newForm.date1.value} ${newForm.time1.value}`,
                        datetime2: `${newForm.date2.value} ${newForm.time2.value}`,
                        datetime3: `${newForm.date3.value} ${newForm.time3.value}`
                    };
                    console.log('Form submitted:', formData);
                    showSuccessMessage(modal);
                    newForm.reset();
                    setTimeout(() => {
                        modal.classList.remove('open');
                        modal.setAttribute('aria-hidden', 'true');
                        document.body.classList.remove('modal-open');
                        setTimeout(() => resetModalContent(modal, newForm), 300);
                    }, 2500);
                });
            }

            // Re-attach close button handlers
            const closeButtons = modal.querySelectorAll('[data-modal-close]');
            closeButtons.forEach(button => {
                button.addEventListener('click', () => {
                    modal.classList.remove('open');
                    modal.setAttribute('aria-hidden', 'true');
                    document.body.classList.remove('modal-open');
                });
            });
        }
    };

    // ============================================
    // Image Protection (ダウンロード防止)
    // ============================================
    const initImageProtection = () => {
        // 保護された画像の右クリックを無効化
        const protectedImages = document.querySelectorAll('.protected-image');

        protectedImages.forEach(container => {
            // 右クリック無効化
            container.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                return false;
            });

            // ドラッグ無効化
            container.addEventListener('dragstart', (e) => {
                e.preventDefault();
                return false;
            });

            // タッチデバイスでの長押し無効化
            container.addEventListener('touchstart', (e) => {
                if (e.touches.length > 1) {
                    e.preventDefault();
                }
            }, { passive: false });
        });

        // 画像要素自体にも追加の保護
        const images = document.querySelectorAll('.protected-image img');
        images.forEach(img => {
            img.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                return false;
            });
        });
    };

    // ============================================
    // FAQ Accordion
    // ============================================
    const initFAQAccordion = () => {
        const faqItems = document.querySelectorAll('.faq-item');

        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');

            question.addEventListener('click', () => {
                const isOpen = item.classList.contains('open');

                // 他のアイテムを閉じる（オプション：一度に1つだけ開く場合）
                // faqItems.forEach(otherItem => {
                //     if (otherItem !== item) {
                //         otherItem.classList.remove('open');
                //         otherItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
                //     }
                // });

                // 現在のアイテムをトグル
                if (isOpen) {
                    item.classList.remove('open');
                    question.setAttribute('aria-expanded', 'false');
                } else {
                    item.classList.add('open');
                    question.setAttribute('aria-expanded', 'true');
                }
            });

            // キーボードアクセシビリティ
            question.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    question.click();
                }
            });
        });
    };

    // ============================================
    // Initialize
    // ============================================
    document.addEventListener('DOMContentLoaded', () => {
        initScrollAnimation();
        initSmoothScroll();
        initMobileNav();
        initModal();
        initImageProtection();
        initFAQAccordion();
    });
})();
