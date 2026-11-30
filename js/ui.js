        // NAVIGAZIONE & UI HELPERS
        // ====================================================================
        function switchTab(tabName) {
            currentTab = tabName;
            document.querySelectorAll('.tab-section').forEach(sec => sec.classList.add('hidden'));
            document.getElementById(`tab-${tabName}`).classList.remove('hidden');

            document.querySelectorAll('.nav-btn').forEach(btn => {
                if (btn.dataset.tab === tabName) {
                    btn.className = 'nav-btn px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-white text-emerald-700 shadow-sm';
                } else {
                    btn.className = 'nav-btn px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 text-slate-600 hover:text-slate-900 hover:bg-white/50';
                }
            });

            document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
                if (btn.dataset.tab === tabName) {
                    btn.classList.add('text-emerald-600', 'bg-emerald-50');
                    btn.classList.remove('text-slate-500');
                } else {
                    btn.classList.remove('text-emerald-600', 'bg-emerald-50');
                    btn.classList.add('text-slate-500');
                }
            });

            if (tabName === 'inventory') renderInventory();
            if (tabName === 'recipes') {
                updateRecipeControlStyles();
                renderRecipeIngredientSelectors();
            }
            if (tabName === 'menu') renderWeeklyMenu();
            if (tabName === 'shopping') renderShoppingList();
            if (tabName === 'saved') renderSavedRecipes();
        }

        function updateShoppingBadges() {
            const unbought = shoppingList.filter(i => !i.checked).length;
            const dBadge = document.getElementById('nav-shopping-badge');
            const mBadge = document.getElementById('mobile-shopping-badge');
            if (unbought > 0) {
                dBadge.textContent = unbought; dBadge.classList.remove('hidden');
                mBadge.textContent = unbought; mBadge.classList.remove('hidden');
            } else {
                dBadge.classList.add('hidden'); mBadge.classList.add('hidden');
            }
        }

        function showToast(message, type = 'success', action = null) {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            const styles = {
                success: 'bg-slate-800 text-white border-l-4 border-emerald-500',
                error: 'bg-rose-600 text-white border-l-4 border-rose-900',
                warning: 'bg-amber-500 text-white border-l-4 border-amber-700',
                info: 'bg-indigo-600 text-white border-l-4 border-indigo-900'
            };
            const icons = {
                success: 'fa-circle-check text-emerald-400',
                error: 'fa-circle-exclamation text-white',
                warning: 'fa-triangle-exclamation text-white',
                info: 'fa-circle-info text-white'
            };
            toast.className = `pointer-events-auto p-3.5 rounded-xl shadow-lg flex items-center gap-3 text-xs sm:text-sm font-semibold animate-slide-up ${styles[type] || styles.success}`;
            toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.success} text-base"></i><span class="flex-1"></span>`;
            toast.querySelector('span').textContent = message;
            const dismiss = () => {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            };
            if (action && action.label && typeof action.onClick === 'function') {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = action.label;
                btn.className = 'ml-1 px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-extrabold';
                btn.onclick = () => { action.onClick(); dismiss(); };
                toast.appendChild(btn);
            }
            container.appendChild(toast);
            setTimeout(dismiss, action ? 7000 : 3200);
        }

        function openConfirmModal(title, message, onConfirm) {
            document.getElementById('confirm-title').textContent = title;
            document.getElementById('confirm-message').textContent = message;
            const btn = document.getElementById('confirm-action-btn');
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            newBtn.addEventListener('click', () => { closeConfirmModal(); onConfirm(); });
            document.getElementById('confirm-modal').classList.remove('hidden');
        }

        function closeConfirmModal() {
            document.getElementById('confirm-modal').classList.add('hidden');
        }

        function escapeHtml(str) {
            return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
        }

        // ====================================================================
