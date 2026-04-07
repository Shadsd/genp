// ВЕСЬ JAVASCRIPT (с браузерными уведомлениями)

// Получаем элементы
const passwordInput = document.getElementById('passwordOutput');
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const useUpper = document.getElementById('useUpper');
const useLower = document.getElementById('useLower');
const useDigits = document.getElementById('useDigits');
const useSymbols = document.getElementById('useSymbols');
const useExcludeAmbiguous = document.getElementById('excludeAmbiguous');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');
const toast = document.getElementById('toastMsg');
const generateToast = document.getElementById('generateToast');

// ПЕРЕМЕННАЯ ДЛЯ РАЗРЕШЕНИЯ УВЕДОМЛЕНИЙ
let notificationsEnabled = false;

// ЗАПРОС РАЗРЕШЕНИЯ НА УВЕДОМЛЕНИЯ ПРИ ЗАГРУЗКЕ
function requestNotificationPermission() {
    if (!("Notification" in window)) {
        console.log("Ваш браузер не поддерживает уведомления");
        return;
    }
    
    if (Notification.permission === "granted") {
        notificationsEnabled = true;
        showBrowserNotification("✅ Уведомления включены", "Теперь вы будете получать оповещения о генерации паролей");
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                notificationsEnabled = true;
                showBrowserNotification("🔔 Уведомления активированы", "Генератор паролей будет присылать оповещения");
            }
        });
    }
}

// ФУНКЦИЯ ДЛЯ ПОКАЗА БРАУЗЕРНОГО УВЕДОМЛЕНИЯ
function showBrowserNotification(title, body, icon = '🔐') {
    if (!notificationsEnabled || Notification.permission !== "granted") return;
    
    // Создаём уведомление
    const notification = new Notification(title, {
        body: body,
        icon: 'https://cdn-icons-png.flaticon.com/512/566/566270.png', // Можно заменить на свою иконку
        badge: '🔐',
        tag: 'password-generator',
        silent: false
    });
    
    // Закрывается через 4 секунды
    setTimeout(() => {
        notification.close();
    }, 4000);
    
    // При клике на уведомление фокусируемся на окне
    notification.onclick = function() {
        window.focus();
        this.close();
    };
}

// Наборы символов
const upperSet = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const lowerSet = 'abcdefghijkmnopqrstuvwxyz';
const digitSet = '23456789';
const symbolSet = '!@#$%^&*()_+[]{}<>?/\\|';
const fullUpper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const fullLower = 'abcdefghijklmnopqrstuvwxyz';
const fullDigits = '0123456789';
const ambiguousChars = new Set(['i', 'l', '1', 'L', 'o', 'O', '0']);

// Функция получения пула символов
function getCharacterPool() {
    let pool = '';
    const exclude = useExcludeAmbiguous ? useExcludeAmbiguous.checked : false;
    
    if (useUpper.checked) {
        pool += exclude ? upperSet : fullUpper;
    }
    if (useLower.checked) {
        pool += exclude ? lowerSet : fullLower;
    }
    if (useDigits.checked) {
        pool += exclude ? digitSet : fullDigits;
    }
    if (useSymbols.checked) {
        pool += symbolSet;
    }
    
    if (exclude) {
        let filtered = '';
        for (let ch of pool) {
            if (!ambiguousChars.has(ch)) {
                filtered += ch;
            }
        }
        pool = filtered;
    }
    
    return pool;
}

// Генерация пароля (улучшенная)
function generatePassword(length, pool) {
    if (!pool || pool.length === 0) return '';
    
    // Получаем активные категории
    const categories = [];
    if (useUpper.checked) categories.push('upper');
    if (useLower.checked) categories.push('lower');
    if (useDigits.checked) categories.push('digit');
    if (useSymbols.checked) categories.push('symbol');
    
    if (categories.length === 0) return '';
    
    // Функция для получения символа из категории
    function getCharFromCategory(category) {
        const exclude = useExcludeAmbiguous ? useExcludeAmbiguous.checked : false;
        let str = '';
        if (category === 'upper') str = exclude ? upperSet : fullUpper;
        if (category === 'lower') str = exclude ? lowerSet : fullLower;
        if (category === 'digit') str = exclude ? digitSet : fullDigits;
        if (category === 'symbol') str = symbolSet;
        
        if (exclude && (category === 'upper' || category === 'lower' || category === 'digit')) {
            let filtered = '';
            for (let c of str) {
                if (!ambiguousChars.has(c)) filtered += c;
            }
            str = filtered;
        }
        return str.length > 0 ? str[Math.floor(Math.random() * str.length)] : null;
    }
    
    let password = [];
    
    // Добавляем по одному символу из каждой категории
    for (let cat of categories) {
        let ch = getCharFromCategory(cat);
        if (ch) password.push(ch);
    }
    
    // Добавляем остальные символы
    const remaining = length - password.length;
    for (let i = 0; i < remaining; i++) {
        const randomIndex = Math.floor(Math.random() * pool.length);
        password.push(pool[randomIndex]);
    }
    
    // Перемешиваем
    for (let i = password.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [password[i], password[j]] = [password[j], password[i]];
    }
    
    return password.join('');
}

// Показ обычного уведомления (тост)
function showNotification(toastElement, message, duration = 1800) {
    if (!toastElement) return;
    toastElement.textContent = message;
    toastElement.classList.add('show');
    setTimeout(() => {
        toastElement.classList.remove('show');
    }, duration);
}

// Обновление пароля (С УВЕДОМЛЕНИЯМИ)
function refreshPassword() {
    const length = parseInt(lengthSlider.value);
    let pool = getCharacterPool();
    
    if (pool.length === 0) {
        passwordInput.value = '⚠️ Выберите тип символов';
        showNotification(generateToast, '⚠️ Выберите символы для генерации', 2000);
        if (notificationsEnabled) {
            showBrowserNotification("⚠️ Ошибка генерации", "Выберите хотя бы один тип символов");
        }
        return;
    }
    
    const newPassword = generatePassword(length, pool);
    passwordInput.value = newPassword;
    
    // ПОКАЗЫВАЕМ УВЕДОМЛЕНИЕ О ГЕНЕРАЦИИ
    showNotification(generateToast, '🎲 Новый пароль сгенерирован!', 1500);
    
    // ПОКАЗЫВАЕМ PUSH-УВЕДОМЛЕНИЕ (браузерное)
    if (notificationsEnabled) {
        showBrowserNotification(
            "🔐 Новый пароль создан", 
            `Длина: ${length} символов | Надёжность: ${getPasswordStrength(newPassword)}`,
            "🔐"
        );
    }
}

// Оценка надёжности пароля
function getPasswordStrength(password) {
    let score = 0;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    if (score >= 5) return "🔒 Отличный";
    if (score >= 3) return "🔐 Хороший";
    return "⚠️ Слабый";
}

// Копирование в буфер
async function copyToClipboard() {
    const text = passwordInput.value;
    
    if (!text || text.includes('⚠️') || text === '') {
        showNotification(toast, '❌ Нечего копировать', 1500);
        return;
    }
    
    try {
        await navigator.clipboard.writeText(text);
        showNotification(toast, '✅ Пароль скопирован!', 1500);
        
        // Показываем push-уведомление об успешном копировании
        if (notificationsEnabled) {
            showBrowserNotification("📋 Успешно скопировано", "Пароль сохранён в буфер обмена");
        }
    } catch (err) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showNotification(toast, '📋 Скопировано!', 1500);
    }
}

// ДОБАВЛЯЕМ КНОПКУ ДЛЯ ВКЛЮЧЕНИЯ УВЕДОМЛЕНИЙ
function addNotificationButton() {
    const settingsDiv = document.querySelector('.settings');
    if (settingsDiv) {
        const notificationDiv = document.createElement('div');
        notificationDiv.className = 'setting-group';
        notificationDiv.innerHTML = `
            <div class="label"><span>🔔</span> Push-уведомления</div>
            <button id="enableNotificationsBtn" class="copy-btn" style="background: #4a6f8a; padding: 0.5rem 1rem;">
                ${notificationsEnabled ? '✅ Включены' : '🔕 Включить уведомления'}
            </button>
        `;
        settingsDiv.appendChild(notificationDiv);
        
        const btn = document.getElementById('enableNotificationsBtn');
        if (btn) {
            btn.addEventListener('click', () => {
                if (Notification.permission === "granted") {
                    notificationsEnabled = true;
                    btn.textContent = '✅ Включены';
                    showBrowserNotification("🔔 Уведомления активны", "Теперь вы будете получать оповещения");
                } else {
                    Notification.requestPermission().then(permission => {
                        if (permission === "granted") {
                            notificationsEnabled = true;
                            btn.textContent = '✅ Включены';
                            showBrowserNotification("🔔 Уведомления активны", "Спасибо за разрешение!");
                        }
                    });
                }
            });
        }
    }
}

// Обработчики событий
lengthSlider.addEventListener('input', () => {
    lengthValue.textContent = lengthSlider.value;
    refreshPassword();
});

useUpper.addEventListener('change', refreshPassword);
useLower.addEventListener('change', refreshPassword);
useDigits.addEventListener('change', refreshPassword);
useSymbols.addEventListener('change', refreshPassword);
if (useExcludeAmbiguous) {
    useExcludeAmbiguous.addEventListener('change', refreshPassword);
}
generateBtn.addEventListener('click', refreshPassword);
copyBtn.addEventListener('click', copyToClipboard);

// Инициализация
requestNotificationPermission();
addNotificationButton();
refreshPassword();