// العناصر الرئيسية
const dashboard = document.getElementById('dashboard');
const simulationArea = document.getElementById('simulation-area');
const passwordArea = document.getElementById('password-simulation-area');
const sqliArea = document.getElementById('sqli-simulation-area');
const xssArea = document.getElementById('xss-simulation-area');
const mitmArea = document.getElementById('mitm-simulation-area');
const emailArea = document.getElementById('email-simulation-area');
const ransomwareArea = document.getElementById('ransomware-simulation-area');
const privacyArea = document.getElementById('privacy-simulation-area');
const permissionsArea = document.getElementById('permissions-simulation-area');
const ddosArea = document.getElementById('ddos-simulation-area');
const cookiesArea = document.getElementById('cookies-simulation-area');
const wifiArea = document.getElementById('wifi-simulation-area');
const desktopArea = document.getElementById('desktop-simulation-area');
const fakeForm = document.getElementById('fake-form');
const passwordForm = document.getElementById('password-form');
const sqliForm = document.getElementById('sqli-form');
const xssForm = document.getElementById('xss-form');
const sqliResult = document.getElementById('sqli-result');
const commentsList = document.getElementById('comments-list');
const feedbackModal = document.getElementById('feedback-modal');
const passwordModal = document.getElementById('password-modal');
const xssModal = document.getElementById('xss-modal');
const sqliModal = document.getElementById('sqli-modal');
const eduModal = document.getElementById('edu-modal');
const mitmModal = document.getElementById('mitm-modal');
const emailModal = document.getElementById('email-modal');
const ransomwareScreen = document.getElementById('ransomware-screen');
const ransomwareModal = document.getElementById('ransomware-modal');
const privacyModal = document.getElementById('privacy-modal');
const permissionsModal = document.getElementById('permissions-modal');
const ddosModal = document.getElementById('ddos-modal');
const cookiesModal = document.getElementById('cookies-modal');
const wifiModal = document.getElementById('wifi-modal');
const pwdGenModal = document.getElementById('pwd-gen-modal');
const quizModal = document.getElementById('quiz-modal');
const certificateModal = document.getElementById('certificate-modal');
const modalExecutedQuery = document.getElementById('modal-executed-query');
const terminalOutput = document.getElementById('terminal-output');
const passwordInput = document.getElementById('test-password');
const crackTimeDisplay = document.getElementById('crack-time-display');
const typingSound = new Audio('typing.mp3');
const phishingError = document.getElementById('phishing-error');
const attemptCount = document.getElementById('attempt-count');
const loadingOverlay = document.getElementById('loading-overlay');
const authScreen = document.getElementById('auth-screen');
const navButtons = document.getElementById('nav-buttons');
const userControls = document.getElementById('user-controls');
const welcomeMsg = document.getElementById('welcome-msg');
const appLoginForm = document.getElementById('app-login-form');
const appRegisterForm = document.getElementById('app-register-form');
const authMsg = document.getElementById('auth-msg');
const completeProfileForm = document.getElementById('complete-profile-form');
const profileForm = document.getElementById('profile-form');
let alertCallback = null;
let attempts = 0;
let pendingUser = null;
let generatedCode = null;
let verificationTimerInterval = null;
let verificationAttempts = 0;

// تتبع السيناريوهات المكتملة
const completedScenarios = JSON.parse(localStorage.getItem('completedScenarios')) || [];
const allScenarios = ['phishing', 'password', 'sqli', 'xss', 'mitm', 'email', 'ransomware', 'privacy', 'permissions', 'ddos', 'cookies', 'wifi', 'desktop'];

// إضافة المستخدم المطلوب للنظام بشكل تلقائي إذا لم يكن موجوداً
(function seedUser() {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    let user = users.find(u => u.username === 'abdallahmht99');
    if (!user) {
        users.push({
            username: 'abdallahmht99',
            password: 'Abdallahmht99@',
            email: 'abdallahmht99@gmail.com',
            role: 'admin',
            fullname: 'Abdallah MHT',
            xp: 0,
            completedScenariosList: []
        });
        localStorage.setItem('users', JSON.stringify(users));
    } else if (user.role !== 'admin') {
        user.role = 'admin';
        localStorage.setItem('users', JSON.stringify(users));
    }
})();

function markScenarioComplete(scenario) {
    if (!completedScenarios.includes(scenario)) {
        completedScenarios.push(scenario);
        localStorage.setItem('completedScenarios', JSON.stringify(completedScenarios));
    }
    awardScenarioXP(scenario); // منح نقاط عند إكمال السيناريو
    updateDashboardUI();
    checkCompletion();
}

function updateDashboardUI() {
    // تحديث شريط التقدم
    const progressPercent = Math.round((completedScenarios.length / allScenarios.length) * 100);
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
        progressBar.style.width = progressPercent + '%';
        progressBar.innerText = progressPercent + '% ' + (localStorage.getItem('appLang') === 'ar' ? 'مكتمل' : 'Completed');
    }

    completedScenarios.forEach(scenario => {
        const card = document.getElementById(`card-${scenario}`);
        if (card) {
            card.classList.add('completed');
            const btn = card.querySelector('button');
            if (btn && !btn.innerText.includes("✅")) {
                 btn.innerText = getTranslation('btn_completed');
                 btn.style.background = "#27ae60";
            }
        }
    });
}

function checkCompletion() {
    const btn = document.getElementById('certificate-btn');
    if (btn && completedScenarios.length >= allScenarios.length) {
        btn.classList.remove('hidden');
    }
    if (completedScenarios.length >= allScenarios.length) {
        if (btn && btn.classList.contains('hidden')) {
            btn.classList.remove('hidden');
            showCustomAlert('🎊 مبروك! لقد أتممت جميع التدريبات بنجاح. يمكنك الآن طباعة شهادتك من القائمة العلوية.', 'success');
            playBeep();
        }
    }
}

// --- نظام تسجيل الدخول والتسجيل ---

// التحقق من حالة تسجيل الدخول
function checkAuth() {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    const guestControls = document.getElementById('guest-controls');
    
    if (user) {
        // المستخدم مسجل دخول
        authScreen.classList.add('hidden');
        dashboard.classList.remove('hidden');
        navButtons.classList.remove('hidden');
        userControls.classList.remove('hidden');
        if (guestControls) guestControls.classList.add('hidden');
        welcomeMsg.innerText = `${getTranslation('welcome_msg')} ${user}`;
        
        // تحديث الصورة الرمزية
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userObj = users.find(u => u.username === user);
        
        // إظهار زر الإدارة إذا كان المستخدم هو admin
        const adminBtn = document.getElementById('admin-btn');
        if (adminBtn) {
            if (userObj && (userObj.role === 'admin' || userObj.username === 'admin')) {
                adminBtn.classList.remove('hidden');
            } else {
                adminBtn.classList.add('hidden');
            }
        }

        updateUserAvatar(userObj);
        updateUserLevelUI(); // تحديث عرض المستوى والنقاط
        
        updateDashboardUI(); // تحديث حالة السيناريوهات للمستخدم
    } else {
        // المستخدم غير مسجل
        authScreen.classList.remove('hidden');
        dashboard.classList.add('hidden');
        navButtons.classList.add('hidden');
        // وضع الضيف (Guest Mode)
        authScreen.classList.add('hidden');
        dashboard.classList.remove('hidden');
        navButtons.classList.remove('hidden');
        userControls.classList.add('hidden');
        if (guestControls) guestControls.classList.remove('hidden');
        
        // إخفاء الأزرار الحساسة للضيوف
        document.getElementById('certificate-btn').classList.add('hidden');
        document.getElementById('admin-btn').classList.add('hidden');
    }
}

function showAuthScreen() {
    resetApp(); // إغلاق أي محاكاة مفتوحة
    dashboard.classList.add('hidden');
    authScreen.classList.remove('hidden');
    navButtons.classList.add('hidden');
}

function goToHome() {
    authScreen.classList.add('hidden');
    checkAuth();
}

// دالة تحديث الصورة الرمزية
function updateUserAvatar(user) {
    const avatarImg = document.getElementById('user-avatar');
    if (!avatarImg) return;

    if (user && user.avatar) {
        avatarImg.src = user.avatar;
        avatarImg.style.display = 'block';
        return;
    }

    const gender = user ? user.gender : null;
    let svgContent = "";
    if (gender === 'female') {
        // أنثى (خلفية وردية)
        svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#e91e63"/><path d="M32 14a10 10 0 1 1-10 10 10 10 0 0 1 10-10zm0 24c12 0 20 8 20 16v4H12v-4c0-8 8-16 20-16z" fill="#fff"/><path d="M18 24c0 8 6 14 14 14s14-6 14-14" fill="none" stroke="#fff" stroke-width="3" opacity="0.5"/></svg>`;
    } else {
        // ذكر أو غير محدد (خلفية زرقاء)
        svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#3498db"/><path d="M32 14a10 10 0 1 1-10 10 10 10 0 0 1 10-10zm0 24c12 0 20 8 20 16v4H12v-4c0-8 8-16 20-16z" fill="#fff"/></svg>`;
    }

    avatarImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`;
    avatarImg.style.display = 'block';
}

// دالة معاينة الصورة عند الرفع
function previewProfileImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('edit-avatar-preview');
            preview.src = e.target.result;
            preview.style.display = 'block';
        }
        reader.readAsDataURL(input.files[0]);
    }
}

// --- نظام النقاط والمستويات (Gamification) ---
const LEVEL_SYSTEM = [
    { name: "مبتدئ 👶", threshold: 0 },
    { name: "حارس 🛡️", threshold: 100 },
    { name: "مدافع ⚔️", threshold: 300 },
    { name: "خبير 🕵️‍♂️", threshold: 600 },
    { name: "أسطورة 👑", threshold: 1000 }
];

function getUserLevelInfo(xp) {
    let level = LEVEL_SYSTEM[0];
    for (let i = 0; i < LEVEL_SYSTEM.length; i++) {
        if (xp >= LEVEL_SYSTEM[i].threshold) {
            level = LEVEL_SYSTEM[i];
        } else {
            break;
        }
    }
    return level;
}

function addXP(amount) {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUser) return;
    if (!currentUser) {
        console.log("Guest earned XP: " + amount);
        return;
    }

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let userIndex = users.findIndex(u => u.username === currentUser);

    if (userIndex !== -1) {
        let user = users[userIndex];
        if (!user.xp) user.xp = 0;
        
        const oldLevel = getUserLevelInfo(user.xp);
        user.xp += amount;
        const newLevel = getUserLevelInfo(user.xp);

        users[userIndex] = user;
        localStorage.setItem('users', JSON.stringify(users));
        
        updateUserLevelUI();
        
        if (newLevel.threshold > oldLevel.threshold) {
            showCustomAlert(`🎉 مبروك! لقد وصلت للمستوى: ${newLevel.name}`, 'success');
            playBeep();
        }
    }
}

function updateUserLevelUI() {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUser) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === currentUser);
    
    if (user && document.getElementById('user-level-display')) {
        const xp = user.xp || 0;
        const level = getUserLevelInfo(xp);
        document.getElementById('user-level-display').innerText = `${level.name} (${xp} XP)`;
    }
}

function awardScenarioXP(scenario) {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUser) return;

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let userIndex = users.findIndex(u => u.username === currentUser);

    if (userIndex !== -1) {
        let user = users[userIndex];
        if (!user.completedScenariosList) user.completedScenariosList = [];
        
        if (!user.completedScenariosList.includes(scenario)) {
            user.completedScenariosList.push(scenario);
            users[userIndex] = user;
            localStorage.setItem('users', JSON.stringify(users));
            addXP(50); // 50 نقطة لكل سيناريو جديد
            showCustomAlert(`+50 XP: إكمال سيناريو ${scenario}`, 'success');
        }
    }
}

// تسجيل الخروج
function logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    resetApp();
    checkAuth();
}

// التبديل إلى تبويب الدخول
function showLogin() {
    appLoginForm.classList.remove('hidden');
    appRegisterForm.classList.add('hidden');
    document.getElementById('tab-login').classList.add('active-tab');
    document.getElementById('tab-register').classList.remove('active-tab');
    authMsg.innerText = '';
}

// التبديل إلى تبويب التسجيل
function showRegister() {
    appLoginForm.classList.add('hidden');
    appRegisterForm.classList.remove('hidden');
    document.getElementById('tab-register').classList.add('active-tab');
    document.getElementById('tab-login').classList.remove('active-tab');
    authMsg.innerText = '';
}

// معالجة نموذج الدخول
appLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const loginInput = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => {
        const storedUsername = (u.username || "").toLowerCase();
        const storedEmail = (u.email || "").toLowerCase();
        const input = loginInput.toLowerCase();
        return (storedUsername === input || storedEmail === input) && u.password === password;
    });

    if (userIndex !== -1) {
        const user = users[userIndex];
        
        // التحقق مما إذا كان الحساب محظوراً
        if (user.isBlocked) {
            authMsg.innerText = getTranslation('auth_blocked_err');
            authMsg.style.color = "red";
            return;
        }

        // محاولة جلب عنوان IP الحقيقي
        let userIp = '127.0.0.1';
        try {
            const ipRes = await fetch('https://api.ipify.org?format=json');
            if (ipRes.ok) {
                const ipData = await ipRes.json();
                userIp = ipData.ip;
            }
        } catch (err) { console.warn("IP fetch failed, using local."); }

        // تسجيل نشاط تسجيل الدخول
        if (!user.loginHistory) user.loginHistory = [];
        user.loginHistory.push({
            date: new Date().toLocaleString(localStorage.getItem('appLang') === 'ar' ? 'ar-SA' : 'en-US'),
            timestamp: Date.now(),
            ip: userIp
        });
        localStorage.setItem('users', JSON.stringify(users));

        if (rememberMe) {
            localStorage.setItem('currentUser', user.username);
        } else {
            sessionStorage.setItem('currentUser', user.username);
        }
        checkAuth();
    } else {
        authMsg.innerText = "❌ بيانات الدخول غير صحيحة";
        authMsg.style.color = "red";
    }
});

// معالجة نموذج التسجيل
appRegisterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    if (password !== confirm) {
        authMsg.innerText = "❌ كلمات المرور غير متطابقة";
        authMsg.style.color = "red";
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.username === username || u.email === email)) {
        authMsg.innerText = "❌ اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل";
        authMsg.style.color = "red";
        return;
    }

    // أول مستخدم يتم تسجيله في النظام (أو إذا كان الاسم admin) يصبح مسؤولاً
    const role = (users.length === 0 || username.toLowerCase() === 'admin') ? 'admin' : 'user';

    // بدء عملية التحقق من البريد الإلكتروني
    pendingUser = { username, email, password, role };
    generatedCode = Math.floor(1000 + Math.random() * 9000); // توليد كود عشوائي
    verificationAttempts = 0;

    document.getElementById('email-verification-modal').classList.remove('hidden');
    startVerificationTimer();

    // محاكاة إرسال البريد الإلكتروني
    setTimeout(() => {
        showCustomAlert(`📧 محاكاة البريد: رمز التحقق الخاص بك هو: ${generatedCode}`, 'info');
    }, 1000);
});

// دالة بدء المؤقت
function startVerificationTimer() {
    let timeLeft = 60;
    const timerDisplay = document.getElementById('verification-timer');
    const resendBtn = document.getElementById('resend-code-btn');
    const progressBar = document.getElementById('verification-progress');
    timerDisplay.innerText = "01:00";
    resendBtn.classList.add('hidden');
    if (progressBar) progressBar.style.width = "100%";
    
    if (verificationTimerInterval) clearInterval(verificationTimerInterval);
    
    verificationTimerInterval = setInterval(() => {
        timeLeft--;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerDisplay.innerText = `0${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
        
        if (progressBar) {
            progressBar.style.width = `${(timeLeft / 60) * 100}%`;
        }
        
        if (timeLeft <= 0) {
            clearInterval(verificationTimerInterval);
            timerDisplay.innerText = "انتهت الصلاحية";
            resendBtn.classList.remove('hidden');
            generatedCode = null; // إبطال الكود القديم
            showCustomAlert('⏰ انتهى الوقت! اطلب رمزاً جديداً.', 'warning');
        }
    }, 1000);
}

// دالة إعادة إرسال الرمز
function resendVerificationCode() {
    generatedCode = Math.floor(1000 + Math.random() * 9000);
    verificationAttempts = 0;
    startVerificationTimer();
    setTimeout(() => {
        showCustomAlert(`📧 محاكاة البريد: رمز التحقق الجديد هو: ${generatedCode}`, 'info');
    }, 1000);
}

// دالة التحقق من الكود المدخل
function verifyEmailCode() {
    const input = document.getElementById('verification-code-input').value;
    if (input === String(generatedCode)) {
        clearInterval(verificationTimerInterval);
        
        document.getElementById('email-verification-modal').classList.add('hidden');
        // الانتقال إلى إكمال الملف الشخصي
        document.getElementById('complete-profile-modal').classList.remove('hidden');
        generatedCode = null; // إبطال الكود
    } else {
        verificationAttempts++;
        if (verificationAttempts >= 3) {
            showCustomAlert('⛔ تم تجاوز الحد الأقصى للمحاولات! تم حظر العملية مؤقتاً.', 'error');
            closeVerificationModal();
        } else {
            showCustomAlert(`❌ رمز التحقق غير صحيح! متبقي ${3 - verificationAttempts} محاولات.`, 'warning');
        }
    }
}

// معالجة نموذج إكمال الملف الشخصي
if (completeProfileForm) {
    completeProfileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fullname = document.getElementById('profile-fullname').value;
        const dob = document.getElementById('profile-dob').value;
        const gender = document.getElementById('profile-gender').value;

        if (pendingUser) {
            // إضافة البيانات الإضافية للمستخدم
            pendingUser.fullname = fullname;
            pendingUser.dob = dob;
            pendingUser.gender = gender;

            const users = JSON.parse(localStorage.getItem('users')) || [];
            users.push(pendingUser);
            localStorage.setItem('users', JSON.stringify(users));

            document.getElementById('complete-profile-modal').classList.add('hidden');
            authMsg.innerText = "✅ تم إنشاء الحساب وإكمال الملف بنجاح! يرجى تسجيل الدخول.";
            authMsg.style.color = "green";
            
            pendingUser = null;
            document.getElementById('verification-code-input').value = '';
            setTimeout(() => showLogin(), 1500);
        }
    });
}

// دوال الملف الشخصي
function showProfile() {
    // إخفاء الشاشات الأخرى
    dashboard.classList.add('hidden');
    simulationArea.classList.add('hidden'); // تأكد من إخفاء أي محاكاة جارية
    document.getElementById('profile-page').classList.remove('hidden');

    // جلب بيانات المستخدم الحالي
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === currentUser);

    if (user) {
        document.getElementById('edit-username').value = user.username;
        document.getElementById('edit-email').value = user.email;
        document.getElementById('edit-fullname').value = user.fullname || '';
        document.getElementById('edit-dob').value = user.dob || '';
        document.getElementById('edit-gender').value = user.gender || '';
        document.getElementById('edit-password').value = ''; // تفريغ كلمة المرور
        
        // عرض الصورة الحالية في المعاينة
        const preview = document.getElementById('edit-avatar-preview');
        if (user.avatar) {
            preview.src = user.avatar;
            preview.style.display = 'block';
        } else {
            // عرض الصورة الافتراضية حسب الجنس
            let svgContent = "";
            if (user.gender === 'female') {
                svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#e91e63"/><path d="M32 14a10 10 0 1 1-10 10 10 10 0 0 1 10-10zm0 24c12 0 20 8 20 16v4H12v-4c0-8 8-16 20-16z" fill="#fff"/><path d="M18 24c0 8 6 14 14 14s14-6 14-14" fill="none" stroke="#fff" stroke-width="3" opacity="0.5"/></svg>`;
            } else {
                svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#3498db"/><path d="M32 14a10 10 0 1 1-10 10 10 10 0 0 1 10-10zm0 24c12 0 20 8 20 16v4H12v-4c0-8 8-16 20-16z" fill="#fff"/></svg>`;
            }
            preview.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`;
            preview.style.display = 'block';
        }
        document.getElementById('profile-pic-upload').value = ''; // تصفير حقل الملف
    }
}

function closeProfile() {
    document.getElementById('profile-page').classList.add('hidden');
    dashboard.classList.remove('hidden');
}

// دوال حذف الحساب
function confirmDeleteAccount() {
    document.getElementById('delete-account-modal').classList.remove('hidden');
}

function closeDeleteAccountModal() {
    document.getElementById('delete-account-modal').classList.add('hidden');
}

function deleteAccount() {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    let users = JSON.parse(localStorage.getItem('users')) || [];
    
    // حذف المستخدم الحالي من القائمة
    users = users.filter(u => u.username !== currentUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    closeDeleteAccountModal();
    showCustomAlert('تم حذف الحساب بنجاح. وداعاً! 👋', 'info');
    setTimeout(() => logout(), 2000);
}

// دالة تصدير بيانات المستخدم
function exportUserData() {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUser) return;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === currentUser);
    const progress = JSON.parse(localStorage.getItem('completedScenarios')) || [];

    if (user) {
        const exportData = {
            profile: {
                username: user.username,
                email: user.email,
                fullname: user.fullname,
                dob: user.dob,
                gender: user.gender
                // avatar is usually too large to export comfortably in JSON text, but can be included if needed.
            },
            xp: user.xp || 0,
            level: getUserLevelInfo(user.xp || 0).name,
            login_history: user.loginHistory || [],
            progress: {
                completed_scenarios: progress,
                total_completed: progress.length,
                export_date: new Date().toISOString()
            }
        };

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `aman_tech_data_${currentUser}_${timestamp}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        
        showCustomAlert('✅ تم تحميل ملف البيانات بنجاح!', 'success');
    }
}

// معالجة استيراد البيانات (Import)
const importInput = document.getElementById('import-file-input');
if (importInput) {
    importInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                processImportedData(importedData);
            } catch (error) {
                showCustomAlert('❌ ملف البيانات غير صالح أو تالف!', 'error');
            }
        };
        reader.readAsText(file);
        this.value = ''; // إعادة تعيين الحقل للسماح باختيار نفس الملف مجدداً
    });
}

function processImportedData(data) {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) return;

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let userIndex = users.findIndex(u => u.username === currentUser);
    
    if (userIndex === -1) return;
    const user = users[userIndex];

    // 1. دمج سجلات الدخول (تجنب التكرار)
    if (data.login_history && Array.isArray(data.login_history)) {
        const existingTimestamps = new Set((user.loginHistory || []).map(h => h.timestamp));
        data.login_history.forEach(h => {
            if (!existingTimestamps.has(h.timestamp)) {
                if (!user.loginHistory) user.loginHistory = [];
                user.loginHistory.push(h);
            }
        });
        user.loginHistory.sort((a, b) => b.timestamp - a.timestamp);
    }

    // دمج النقاط (XP)
    if (data.profile && data.profile.xp) {
        if (!user.xp || data.profile.xp > user.xp) {
            user.xp = data.profile.xp;
        }
    }

    // 2. دمج السيناريوهات المكتملة (تجنب التكرار)
    if (data.progress && Array.isArray(data.progress.completed_scenarios)) {
        data.progress.completed_scenarios.forEach(scenario => {
            markScenarioComplete(scenario);
        });
    }

    users[userIndex] = user;
    localStorage.setItem('users', JSON.stringify(users));
    showCustomAlert('✅ تم استيراد البيانات ودمجها بنجاح!', 'success');
}

// معالجة حفظ تعديلات الملف الشخصي
if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = users.findIndex(u => u.username === currentUser);

        if (userIndex !== -1) {
            const email = document.getElementById('edit-email').value;
            const fullname = document.getElementById('edit-fullname').value;
            const dob = document.getElementById('edit-dob').value;
            const gender = document.getElementById('edit-gender').value;
            const newPass = document.getElementById('edit-password').value;
            const fileInput = document.getElementById('profile-pic-upload');

            const saveUser = (avatarData) => {
                users[userIndex].email = email;
                users[userIndex].fullname = fullname;
                users[userIndex].dob = dob;
                users[userIndex].gender = gender;
                if (newPass) users[userIndex].password = newPass;
                if (avatarData) users[userIndex].avatar = avatarData;

                localStorage.setItem('users', JSON.stringify(users));
                showCustomAlert('✅ تم تحديث البيانات بنجاح!', 'success');
                updateUserAvatar(users[userIndex]); 
                closeProfile();
            };
            
            if (fileInput.files && fileInput.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    saveUser(e.target.result);
                };
                reader.readAsDataURL(fileInput.files[0]);
            } else {
                saveUser(null);
            }
        }
    });
}

function closeVerificationModal() {
    document.getElementById('email-verification-modal').classList.add('hidden');
    pendingUser = null;
    generatedCode = null;
    if (verificationTimerInterval) clearInterval(verificationTimerInterval);
}

// تشغيل التحقق عند البدء
checkAuth();

// دالة لبدء المحاكاة
function startSimulation(type) {
    // إظهار شاشة التحميل وإعادة تشغيل الأنيميشن
    loadingOverlay.classList.remove('hidden');
    const bar = loadingOverlay.querySelector('.loading-bar');
    bar.style.animation = 'none';
    bar.offsetHeight; /* trigger reflow */
    bar.style.animation = null; 

    setTimeout(() => {
        loadingOverlay.classList.add('hidden');

        if (type === 'phishing') {
            dashboard.classList.add('hidden');
            simulationArea.classList.remove('hidden');
        } else if (type === 'password') {
            dashboard.classList.add('hidden');
            passwordArea.classList.remove('hidden');
        } else if (type === 'sqli') {
            dashboard.classList.add('hidden');
            sqliArea.classList.remove('hidden');
        } else if (type === 'xss') {
            dashboard.classList.add('hidden');
            xssArea.classList.remove('hidden');
        } else if (type === 'mitm') {
            dashboard.classList.add('hidden');
            mitmArea.classList.remove('hidden');
        } else if (type === 'email') {
            dashboard.classList.add('hidden');
            emailArea.classList.remove('hidden');
        } else if (type === 'ransomware') {
            dashboard.classList.add('hidden');
            ransomwareArea.classList.remove('hidden');
        } else if (type === 'privacy') {
            dashboard.classList.add('hidden');
            privacyArea.classList.remove('hidden');
        } else if (type === 'permissions') {
            dashboard.classList.add('hidden');
            permissionsArea.classList.remove('hidden');
        } else if (type === 'ddos') {
            dashboard.classList.add('hidden');
            ddosArea.classList.remove('hidden');
        } else if (type === 'cookies') {
            dashboard.classList.add('hidden');
            cookiesArea.classList.remove('hidden');
        } else if (type === 'wifi') {
            dashboard.classList.add('hidden');
            wifiArea.classList.remove('hidden');
        } else if (type === 'desktop') {
            dashboard.classList.add('hidden');
            desktopArea.classList.remove('hidden');
            updateDesktopClock();
            desktopClockInterval = setInterval(updateDesktopClock, 1000);
        }
    }, 1500);
}

// التعامل مع تقديم النموذج الوهمي
fakeForm.addEventListener('submit', function(e) {
    e.preventDefault(); // منع إعادة تحميل الصفحة
    
    attempts++;
    attemptCount.innerText = attempts;
    phishingError.classList.remove('hidden');
    fakeForm.reset();

    // إظهار رسالة التوعية بعد 3 محاولات
    if (attempts >= 3) {
        showFeedback();
    }
});

// التعامل مع محاكاة كلمات المرور
passwordForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const password = document.getElementById('test-password').value;
    runBruteForce(password);
});

// التعامل مع محاكاة SQL Injection
sqliForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const username = document.getElementById('sqli-username').value;
    const password = document.getElementById('sqli-password').value;
    const mode = document.getElementById('sqli-mode').value;

    sqliResult.style.display = 'block';
    sqliResult.innerHTML = 'جاري الاتصال بالخادم...';

    try {
        const response = await fetch('http://localhost:5000/simulate/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, mode })
        });
        
        const data = await response.json();

        if (data.status === 'success') {
            modalExecutedQuery.innerText = data.executed_query;
            sqliModal.classList.remove('hidden');
            markScenarioComplete('sqli');
        }
        
        const statusColor = data.status === 'success' ? '#27ae60' : '#c0392b';
        const statusText = data.status === 'success' ? 'تم تسجيل الدخول بنجاح (تم الاختراق!)' : 'فشل تسجيل الدخول';

        sqliResult.innerHTML = `
            <h3 style="color: ${statusColor}; margin-top: 0;">${statusText}</h3>
            <p><strong>الاستعلام المنفذ (Query):</strong> <br><code style="background:#333; color:#0f0; padding: 2px 5px;">${data.executed_query}</code></p>
            <p><strong>التحليل:</strong> ${data.explanation}</p>
        `;
    } catch (error) {
        sqliResult.innerHTML = `<p style="color:red">خطأ: تأكد من تشغيل ملف Python (import sqlite3.py) في الخلفية.</p>`;
    }
});

// التعامل مع محاكاة XSS
xssForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const input = document.getElementById('xss-input').value;
    
    // إضافة التعليق إلى القائمة (للمحاكاة البصرية)
    const newComment = document.createElement('div');
    newComment.className = 'comment';
    // نستخدم innerText هنا لمنع التنفيذ الفعلي للكود في المتصفح لأغراض الأمان في هذا المثال،
    // لكننا سنحاكي التنفيذ في الخطوة التالية.
    newComment.innerHTML = `👤 <strong>زائر:</strong> ${input.replace(/</g, "&lt;").replace(/>/g, "&gt;")}`;
    commentsList.appendChild(newComment);

    // التحقق مما إذا كان النص يحتوي على سكربت
    if (/<\s*script/i.test(input)) {
        // محاكاة تنفيذ المتصفح للكود
        setTimeout(() => {
            showCustomAlert("XSS Alert: تم تنفيذ الكود الذي أدخلته!", 'warning', () => {
                xssModal.classList.remove('hidden');
                markScenarioComplete('xss');
            });
        }, 100);
    }

    document.getElementById('xss-input').value = '';
});

// التعامل مع محاكاة MITM
function runMitmAttack() {
    const input = document.getElementById('mitm-data-input').value;
    const protocol = document.querySelector('input[name="protocol"]:checked').value;
    const snifferScreen = document.getElementById('mitm-sniffer-screen');
    const serverScreen = document.getElementById('server-screen');
    const packet = document.getElementById('mitm-packet');
    const snifferBox = document.getElementById('sniffer-box');
    
    if (!input) {
        showCustomAlert("الرجاء إدخال بيانات لإرسالها!", 'error');
        return;
    }

    // إعادة تعيين الشاشات
    snifferScreen.innerHTML = ">_ capturing packets...";
    serverScreen.innerHTML = '<span class="cursor">...</span>';
    serverScreen.style.color = "#7f8c8d";

    // إعداد الحزمة للحركة
    packet.className = 'packet'; // إعادة تعيين الكلاسات
    void packet.offsetWidth; // Trigger reflow لإعادة تشغيل الأنيميشن
    
    // الخطوة 1: التحرك نحو المخترق
    packet.classList.add('step-1');
    if (protocol === 'http') packet.classList.add('is-http');
    else packet.classList.add('is-https');

    // بعد وصول الحزمة للمخترق (1.5 ثانية)
    setTimeout(() => {
        // تشغيل صوت تنبيه قصير
        playBeep();

        // تأثير النبض للمخترق
        snifferBox.classList.add('sniffer-pulse');
        setTimeout(() => snifferBox.classList.remove('sniffer-pulse'), 500);

        if (protocol === 'http') {
            // غير آمن
            snifferScreen.innerHTML = `>_ PACKET CAPTURED!<br>------------------<br>Protocol: HTTP<br>Payload: <span style="color:red; font-weight:bold;">${input}</span><br>------------------`;
        } else {
            // آمن (مشفر)
            const encrypted = btoa(input).split('').reverse().join('') + "=="; 
            snifferScreen.innerHTML = `>_ PACKET CAPTURED!<br>------------------<br>Protocol: HTTPS (TLS)<br>Payload: <span style="color:yellow;">${encrypted.substring(0, 20)}...</span><br>(ENCRYPTED DATA)<br>------------------`;
        }

        // الخطوة 2: التحرك نحو الخادم
        packet.classList.remove('step-1');
        packet.classList.add('step-2');

        // بعد وصول الحزمة للخادم (1.5 ثانية أخرى)
        setTimeout(() => {
            serverScreen.innerHTML = `تم الاستلام (تم فك التشفير): ${input}`;
            serverScreen.style.color = "#27ae60";
            
            // إخفاء الحزمة
            packet.style.display = 'none';

            // إظهار النتيجة النهائية
            setTimeout(() => showMitmFeedback(protocol === 'http'), 500);
        }, 1500);

    }, 1500);
}

// حساب الوقت المقدر لكسر كلمة المرور
passwordInput.addEventListener('input', function() {
    const password = this.value;
    const result = estimateCrackTime(password);
    
    if (password.length === 0) {
        crackTimeDisplay.innerText = '';
        return;
    }

    crackTimeDisplay.innerText = `الوقت المقدر لكسرها (هجوم GPU): ${result}`;
    // تغيير اللون بناءً على قوة الكلمة
    crackTimeDisplay.style.color = result.includes('فوري') || result.includes('ثانية') || result.includes('دقيقة') ? '#e74c3c' : '#27ae60';
});

function estimateCrackTime(password) {
    let pool = 0;
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(password)) pool += 32;

    if (pool === 0) return 'فوري';

    // المعادلة: الاحتمالات = حجم_المجموعة ^ الطول
    // نفترض سرعة تخمين 10 مليار محاولة في الثانية (GPU قوي)
    const combinations = BigInt(pool) ** BigInt(password.length);
    const speed = 10_000_000_000n; 
    const seconds = combinations / speed;

    if (seconds < 1n) return 'فوري (أقل من ثانية)';
    if (seconds < 60n) return `${seconds} ثانية`;
    if (seconds < 3600n) return `${seconds / 60n} دقيقة`;
    if (seconds < 86400n) return `${seconds / 3600n} ساعة`;
    if (seconds < 31536000n) return `${seconds / 86400n} يوم`;
    if (seconds < 3153600000n) return `${seconds / 31536000n} سنة`;
    return 'قرون عديدة (آمنة)';
}

function runBruteForce(password) {
    const commonPasswords = ['123456', 'password', '12345678', 'qwerty', '12345', 'admin', 'welcome', 'football'];
    terminalOutput.innerHTML = '>_ بدء الهجوم...<br><span class="cursor"></span>';
    
    // تشغيل صوت الكتابة
    typingSound.currentTime = 0;
    typingSound.loop = true;
    typingSound.play().catch(e => console.log("Audio play failed:", e));
    
    let i = 0;
    let cracked = false;

    const interval = setInterval(() => {
        if (i >= commonPasswords.length) {
            clearInterval(interval);
            typingSound.pause();
            if (!cracked) {
                let currentHtml = terminalOutput.innerHTML.replace('<span class="cursor"></span>', '');
                terminalOutput.innerHTML = currentHtml + `>_ <span style="color:red">فشل القاموس الأساسي.</span><br>> جاري تجربة القوة الغاشمة الكاملة...<span class="cursor"></span>`;
                setTimeout(() => showPasswordFeedback(false), 1500);
            }
            return;
        }

        const guess = commonPasswords[i];
        let currentHtml = terminalOutput.innerHTML.replace('<span class="cursor"></span>', '');
        terminalOutput.innerHTML = currentHtml + `> تجربة: ${guess}<br><span class="cursor"></span>`;
        terminalOutput.scrollTop = terminalOutput.scrollHeight;

        if (guess === password) {
            clearInterval(interval);
            typingSound.pause();
            cracked = true;
            let currentHtml = terminalOutput.innerHTML.replace('<span class="cursor"></span>', '');
            terminalOutput.innerHTML = currentHtml + `>_ <span style="color:red; font-weight:bold;">تم العثور على التطابق: ${password}</span><span class="cursor"></span>`;
            setTimeout(() => showPasswordFeedback(true), 1000);
        }
        i++;
    }, 150);
}

// إظهار نافذة التعلم
function showFeedback() {
    feedbackModal.classList.remove('hidden');
    markScenarioComplete('phishing');
}

function showPasswordFeedback(cracked) {
    const text = document.getElementById('password-feedback-text');
    if (cracked) {
        text.innerHTML = "كلمة المرور التي اخترتها موجودة في قوائم 'أشهر كلمات المرور'. يمكن للمخترق كسرها في أجزاء من الثانية!";
    } else {
        text.innerHTML = "كلمة المرور هذه ليست في القائمة الأكثر شيوعاً، لكن تذكر أن القوة الغاشمة الحقيقية تجرب مليارات الاحتمالات.";
    }
    passwordModal.classList.remove('hidden');
    markScenarioComplete('password');
}

function showMitmFeedback(isHacked) {
    const title = document.getElementById('mitm-title');
    const msg = document.getElementById('mitm-msg');
    
    if (isHacked) {
        title.innerText = "⚠️ تم اعتراض بياناتك!";
        title.className = "danger-text";
        msg.innerText = "لأنك استخدمت اتصالاً غير مشفر (HTTP)، استطاع المخترق قراءة البيانات بوضوح تام.";
    } else {
        title.innerText = "✅ بياناتك آمنة (مشفرة)";
        title.className = ""; 
        title.style.color = "#27ae60";
        msg.innerText = "رغم أن المخترق اعترض الحزمة، إلا أنه لم يستطع قراءة المحتوى لأنه مشفر باستخدام HTTPS.";
    }
    mitmModal.classList.remove('hidden');
    markScenarioComplete('mitm');
}

// دالة تشغيل فخ البريد الإلكتروني
function triggerEmailTrap() {
    emailModal.classList.remove('hidden');
    markScenarioComplete('email');
}

// دوال Ransomware
function triggerRansomware() {
    playBeep(); // تشغيل صوت للتأثير
    ransomwareScreen.classList.remove('hidden');
}

function showRansomwareEdu() {
    ransomwareScreen.classList.add('hidden');
    ransomwareModal.classList.remove('hidden');
    markScenarioComplete('ransomware');
}

// دوال Privacy
function showPrivacyEdu() {
    privacyModal.classList.remove('hidden');
    markScenarioComplete('privacy');
}

// دوال Permissions
function triggerPermissionsTrap() {
    permissionsModal.classList.remove('hidden');
    markScenarioComplete('permissions');
}

// دوال DDoS
function launchDdosAttack() {
    const serverIcon = document.getElementById('target-server');
    const loadBar = document.getElementById('server-load-bar');
    const cpuText = document.getElementById('cpu-usage');
    const statusText = document.getElementById('server-status-text');
    
    serverIcon.classList.add('server-shaking');
    
    let load = 10;
    const interval = setInterval(() => {
        load += Math.random() * 5; // زيادة عشوائية سريعة
        if (load > 100) load = 100;
        
        loadBar.style.width = load + '%';
        cpuText.innerText = Math.floor(load) + '%';
        
        // تغيير اللون حسب الضغط
        if (load < 50) loadBar.style.background = '#27ae60';
        else if (load < 90) loadBar.style.background = '#f39c12';
        else loadBar.style.background = '#c0392b';
        
        if (load >= 100) {
            clearInterval(interval);
            serverIcon.classList.remove('server-shaking');
            serverIcon.innerText = '🔥'; // الخادم احترق
            statusText.innerText = 'غير متصل (Offline)';
            statusText.style.color = '#c0392b';
            setTimeout(() => ddosModal.classList.remove('hidden'), 500);
            markScenarioComplete('ddos');
        }
    }, 100);
}

// دوال Cookies
function loginCookieSim() {
    document.getElementById('cookie-login-view').classList.add('hidden');
    document.getElementById('cookie-session-view').classList.remove('hidden');
}

function stealCookieSim() {
    const consoleScreen = document.getElementById('attacker-console');
    consoleScreen.innerHTML += '<br>>_ receiving data...';
    
    setTimeout(() => {
        consoleScreen.innerHTML += '<br>>_ <span style="color:#e74c3c">COOKIE STOLEN: session_id=a7f3...9z</span>';
        consoleScreen.innerHTML += '<br>>_ Accessing account... SUCCESS';
        playBeep();
        setTimeout(() => cookiesModal.classList.remove('hidden'), 1000);
        markScenarioComplete('cookies');
    }, 1000);
}

// دوال Wi-Fi
function connectWifi(type) {
    const statusDiv = document.getElementById('wifi-connection-status');
    statusDiv.innerText = "جاري الاتصال...";
    statusDiv.style.color = "#333";
    
    setTimeout(() => {
        if (type === 'secure') {
            statusDiv.innerText = "🔒 يطلب كلمة المرور (آمن)";
            statusDiv.style.color = "#27ae60";
        } else {
            statusDiv.innerText = "⚠️ متصل (غير آمن)";
            statusDiv.style.color = "#e74c3c";
            setTimeout(() => {
                wifiModal.classList.remove('hidden');
                markScenarioComplete('wifi');
            }, 1000);
        }
    }, 1000);
}

// دوال نافذة التعليم النظرية
function showEduModal() {
    eduModal.classList.remove('hidden');
}
function closeEduModal() {
    eduModal.classList.add('hidden');
}

// دوال مولد كلمات المرور
function showPwdGenModal() {
    pwdGenModal.classList.remove('hidden');
}
function closePwdGenModal() {
    pwdGenModal.classList.add('hidden');
}

// دوال الشهادة
function showCertificateModal() {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    
    if (!currentUser) {
        showCustomAlert('🔒 يتطلب إصدار الشهادة تسجيل الدخول لحفظ تقدمك ونقاطك.', 'info', () => {
            showAuthScreen();
        });
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userObj = users.find(u => u.username === currentUser);
    
    const certNameElem = document.getElementById('cert-name');
    if (userObj && userObj.fullname) {
        certNameElem.innerText = userObj.fullname;
    } else {
        certNameElem.innerText = currentUser || "مستخدم المنصة";
    }
    
    document.getElementById('cert-date').innerText = new Date().toLocaleDateString('ar-SA');
    certificateModal.classList.remove('hidden');
}

function showAdminPanel() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const listContainer = document.getElementById('admin-user-list');
    const totalUsersElem = document.getElementById('admin-total-users-count');
    const totalXpElem = document.getElementById('admin-total-xp-count');

    listContainer.innerHTML = '';
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');

    let totalXP = 0;

    users.forEach(user => {
        totalXP += (user.xp || 0);
        const progress = user.completedScenariosList ? user.completedScenariosList.length : 0;
        const row = document.createElement('tr');
        row.style.borderBottom = "1px solid #eee";
        if (user.isBlocked) {
            row.style.backgroundColor = "rgba(192, 57, 43, 0.1)";
        }

        // المسؤول لا يمكنه حظر نفسه
        let blockBtn = '';
        if (user.username !== currentUser) {
            const label = user.isBlocked ? getTranslation('admin_unblock_btn') : getTranslation('admin_block_btn');
            const color = user.isBlocked ? '#27ae60' : '#c0392b';
            blockBtn = `<button onclick="toggleBlockUser('${user.username}')" style="background:${color}; padding: 5px; font-size: 0.8em; width: 100%;">${label}</button>`;
        }

        row.innerHTML = `
            <td style="padding: 10px;">
                <strong>${user.fullname || user.username}</strong> ${user.isBlocked ? '🛑' : ''}<br>
                <small style="color:#666">${user.email}</small>
            </td>
            <td style="padding: 10px;">${user.xp || 0} XP</td>
            <td style="padding: 10px;">${progress} / ${allScenarios.length}</td>
            <td style="padding: 10px;">
                <button onclick="showLoginHistory('${user.username}')" style="background:#3498db; padding: 5px; font-size: 0.8em; margin-bottom: 2px; width: 100%;">${getTranslation('admin_history_btn')}</button>
                <button onclick="resetUserProgress('${user.username}')" style="background:#e67e22; padding: 5px; font-size: 0.8em; margin-bottom: 2px; width: 100%;">${getTranslation('admin_reset_btn')}</button>
                ${blockBtn}
            </td>
        `;
        listContainer.appendChild(row);
    });

    if (totalUsersElem) totalUsersElem.innerText = users.length;
    if (totalXpElem) totalXpElem.innerText = totalXP.toLocaleString();

    document.getElementById('admin-modal').classList.remove('hidden');
}

function showLoginHistory(username) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username);
    const listContainer = document.getElementById('login-history-list');
    const modalTitle = document.getElementById('history-modal-title');
    
    if (!user) return;
    
    modalTitle.innerText = `${getTranslation('admin_history_title')}: ${user.fullname || user.username}`;
    listContainer.innerHTML = '';
    
    if (user.loginHistory && user.loginHistory.length > 0) {
        // عرض السجلات من الأحدث إلى الأقدم
        [...user.loginHistory].reverse().forEach(entry => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${entry.date}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;"><code>${entry.ip || 'Unknown'}</code></td>
            `;
            listContainer.appendChild(row);
        });
    } else {
        listContainer.innerHTML = `<tr><td colspan="2" style="padding: 20px;">${getTranslation('admin_history_empty')}</td></tr>`;
    }
    document.getElementById('login-history-modal').classList.remove('hidden');
}

function resetUserProgress(username) {
    if (confirm(`هل أنت متأكد من تصفير تقدم المستخدم ${username}؟`)) {
        let users = JSON.parse(localStorage.getItem('users')) || [];
        const idx = users.findIndex(u => u.username === username);
        if (idx !== -1) {
            users[idx].completedScenariosList = [];
            users[idx].xp = 0;
            localStorage.setItem('users', JSON.stringify(users));
            showAdminPanel(); // تحديث القائمة
            showCustomAlert('تم تصفير تقدم المستخدم بنجاح', 'success');
        }
    }
}

function toggleBlockUser(username) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const idx = users.findIndex(u => u.username === username);
    if (idx !== -1) {
        users[idx].isBlocked = !users[idx].isBlocked;
        localStorage.setItem('users', JSON.stringify(users));
        showAdminPanel(); // تحديث العرض
        const msg = users[idx].isBlocked ? 'تم حظر الحساب بنجاح' : 'تم فك الحظر عن الحساب';
        showCustomAlert(msg, 'info');
    }
}

function closeCertificateModal() {
    certificateModal.classList.add('hidden');
}

function printCertificate() {
    window.print();
}

async function shareCertificate() {
    const area = document.getElementById('certificate-print-area');
    try {
        const canvas = await html2canvas(area);
        const dataUrl = canvas.toDataURL('image/png');
        
        if (navigator.share) {
            const response = await fetch(dataUrl);
            const blob = await response.blob();
            const file = new File([blob], 'certificate.png', { type: 'image/png' });
            
            await navigator.share({
                files: [file],
                title: getTranslation('cert_title'),
                text: 'لقد أتممت تدريب الأمن السيبراني في منصة أمان تك!'
            });
        } else {
            const link = document.createElement('a');
            link.download = 'certificate.png';
            link.href = dataUrl;
            link.click();
            showCustomAlert('لم يتم العثور على ميزة المشاركة في متصفحك، تم تحميل الشهادة كصورة بدلاً من ذلك.', 'info');
        }
    } catch (err) {
        console.error('Error sharing certificate:', err);
    }
}

function generateStrongPassword() {
    const length = document.getElementById('pwd-length').value;
    const includeUpper = document.getElementById('inc-upper').checked;
    const includeLower = document.getElementById('inc-lower').checked;
    const includeNum = document.getElementById('inc-num').checked;
    const includeSym = document.getElementById('inc-sym').checked;
    
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+~`|}{[]:;?><,./-=";
    
    let chars = "";
    if (includeUpper) chars += upper;
    if (includeLower) chars += lower;
    if (includeNum) chars += numbers;
    if (includeSym) chars += symbols;
    
    if (chars === "") {
        showCustomAlert("الرجاء اختيار نوع واحد من الحروف على الأقل!", 'warning');
        return;
    }
    
    let password = "";
    for (let i = 0; i < length; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    document.getElementById('generated-pwd').value = password;
}

// --- نظام الاختبارات القصيرة (Quiz System) ---
const quizData = {
    'phishing': {
        question: "ما هو المؤشر الأكثر وضوحاً الذي يكشف أن صفحة البنك في السيناريو كانت مزيفة؟",
        options: [
            "شعار البنك كان صغيراً جداً",
            "الرابط (URL) كان يحتوي على أخطاء إملائية ولم يستخدم HTTPS",
            "الصفحة طلبت اسم المستخدم فقط"
        ],
        correct: 1 // الإجابة الصحيحة هي الخيار الثاني (index 1)
    },
    'password': {
        question: "ما هي الخصائص الأساسية لكلمة المرور القوية؟",
        options: [
            "قصيرة وسهلة التذكر (مثل 123456)",
            "تحتوي على اسمك وتاريخ ميلادك لسهولة الاسترجاع",
            "طويلة (12+ خانة) وتحتوي على خليط من الرموز والأرقام والحروف"
        ],
        correct: 2
    },
    'sqli': {
        question: "ما هي الطريقة الأكثر فعالية لمنع هجمات حقن SQL؟",
        options: [
            "إخفاء اسم قاعدة البيانات عن المستخدمين",
            "استخدام الاستعلامات المجهزة (Prepared Statements) والتحقق من المدخلات",
            "استخدام كلمات مرور معقدة لحساب المدير فقط"
        ],
        correct: 1
    },
    'xss': {
        question: "ما هو الخطر الرئيسي لثغرة XSS؟",
        options: [
            "إيقاف الخادم عن العمل",
            "تنفيذ أكواد برمجية خبيثة في متصفح الضحية لسرقة الجلسات",
            "بطء سرعة الإنترنت لدى المستخدم"
        ],
        correct: 1
    },
    'mitm': {
        question: "ما هو البروتوكول الذي يساعد في الحماية من هجمات الوسيط (MITM) بتشفير البيانات؟",
        options: [
            "HTTP",
            "FTP",
            "HTTPS"
        ],
        correct: 2
    },
    'email': {
        question: "أي من التالي يعتبر مؤشراً قوياً على أن الرسالة هي محاولة تصيد؟",
        options: [
            "وجود شعار الشركة الرسمي",
            "استخدام تحية عامة (عزيزي العميل) والتهديد بإغلاق الحساب فوراً",
            "خلو الرسالة من الأخطاء الإملائية"
        ],
        correct: 1
    },
    'ransomware': {
        question: "ما هو الإجراء الأول الذي يجب اتخاذه عند الإصابة ببرمجية فدية؟",
        options: [
            "دفع الفدية فوراً لاستعادة الملفات",
            "فصل الجهاز عن الشبكة لمنع انتشار العدوى واستعادة النسخة الاحتياطية",
            "إعادة تشغيل الجهاز عدة مرات"
        ],
        correct: 1
    },
    'privacy': {
        question: "متى يكون الوقت الأنسب لمشاركة صور إجازتك العائلية على وسائل التواصل؟",
        options: [
            "أثناء تواجدك في المطار للمغادرة",
            "بمجرد وصولك للفندق",
            "بعد عودتك إلى المنزل بسلام"
        ],
        correct: 2
    },
    'permissions': {
        question: "تطبيق 'آلة حاسبة' يطلب الإذن للوصول إلى الكاميرا وجهات الاتصال. ماذا تفعل؟",
        options: [
            "أوافق، ربما يحتاجها لميزة لا أعرفها",
            "أرفض، لأن هذه الصلاحيات غير ضرورية لعمل الآلة الحاسبة",
            "أوافق فقط إذا كان التطبيق مجانياً"
        ],
        correct: 1
    },
    'ddos': {
        question: "ما هو الهدف الرئيسي من هجوم حجب الخدمة (DDoS)؟",
        options: [
            "سرقة بيانات المستخدمين",
            "تشفير ملفات الخادم",
            "إغراق الخادم بالطلبات لجعله غير متاح للمستخدمين الحقيقيين"
        ],
        correct: 2
    },
    'cookies': {
        question: "ماذا يحدث إذا تمكن المخترق من سرقة ملف تعريف الارتباط (Session ID) الخاص بك؟",
        options: [
            "يحصل على كلمة مرورك",
            "يمكنه الدخول إلى حسابك وانتحال شخصيتك دون الحاجة لكلمة المرور",
            "لا يحدث شيء لأن الكوكيز غير مهمة"
        ],
        correct: 1
    },
    'wifi': {
        question: "ما هي أفضل ممارسة عند استخدام شبكة واي فاي عامة في مقهى؟",
        options: [
            "استخدامها للدخول للحسابات البنكية لتوفير البيانات",
            "استخدام شبكة افتراضية خاصة (VPN) لتشفير الاتصال",
            "الاتصال فقط بالشبكات التي ليس لها كلمة مرور لسهولة الدخول"
        ],
        correct: 1
    }
};

function startQuiz(scenario) {
    // إخفاء نافذة التعليم الحالية
    // إخفاء جميع نوافذ التعليم المحتملة
    const modals = document.querySelectorAll('.modal');
    modals.forEach(m => m.classList.add('hidden'));
    
    quizModal.setAttribute('data-scenario', scenario); // حفظ السيناريو الحالي
    const data = quizData[scenario];
    if (!data) {
        resetApp(); // إذا لم يوجد سؤال لهذا السيناريو، نعود للرئيسية
        return;
    }

    document.getElementById('quiz-question').innerText = data.question;
    const optionsContainer = document.getElementById('quiz-options');
    optionsContainer.innerHTML = '';
    document.getElementById('quiz-feedback').innerText = '';
    document.getElementById('quiz-close-btn').classList.add('hidden');

    // إنشاء أزرار الخيارات
    data.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.className = 'auth-btn'; // استخدام نفس تنسيق الأزرار الموجود
        btn.style.background = '#3498db';
        btn.style.marginTop = '5px';
        btn.onclick = () => checkQuizAnswer(index, data.correct, btn);
        optionsContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
}

function checkQuizAnswer(selected, correct, btnElement) {
    const feedback = document.getElementById('quiz-feedback');
    const allBtns = document.getElementById('quiz-options').querySelectorAll('button');
    
    // تعطيل كل الأزرار لمنع الإجابة مرة أخرى
    allBtns.forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.6';
        btn.style.cursor = 'not-allowed';
    });

    if (selected === correct) {
        btnElement.style.background = '#27ae60'; // أخضر
        btnElement.style.opacity = '1';
        feedback.innerText = "✅ إجابة صحيحة! أحسنت.";
        feedback.style.color = '#27ae60';
        showCustomAlert('🌟 ممتاز! لقد استوعبت الدرس جيداً.', 'success');
        const scenario = document.getElementById('quiz-modal').getAttribute('data-scenario');
        handleQuizSuccess(scenario);
    } else {
        btnElement.style.background = '#c0392b'; // أحمر
        btnElement.style.opacity = '1';
        // تمييز الإجابة الصحيحة
        allBtns[correct].style.background = '#27ae60';
        allBtns[correct].style.opacity = '1';
        
        feedback.innerText = "❌ إجابة خاطئة. الإجابة الصحيحة هي الملونة بالأخضر.";
        feedback.style.color = '#c0392b';
    }
    
    document.getElementById('quiz-close-btn').classList.remove('hidden');
}

function handleQuizSuccess(scenario) {
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (!currentUser) return;

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let userIndex = users.findIndex(u => u.username === currentUser);

    if (userIndex !== -1) {
        let user = users[userIndex];
        if (!user.completedQuizzes) user.completedQuizzes = [];

        if (!user.completedQuizzes.includes(scenario)) {
            user.completedQuizzes.push(scenario);
            users[userIndex] = user;
            localStorage.setItem('users', JSON.stringify(users));
            addXP(20); // 20 نقطة لكل اختبار صحيح
            showCustomAlert(`+20 XP: إجابة صحيحة!`, 'success');
        }
    }
}

function closeQuizModal() {
    quizModal.classList.add('hidden');
    resetApp();
}

// دالة نسخ النص
function copyText(text, btnElement) {
    // منع التداخل عند النقر المتكرر وحفظ النص الأصلي
    if (btnElement.innerText === "✅ تم النسخ!") return;

    navigator.clipboard.writeText(text).then(() => {
        const originalText = btnElement.innerText;
        btnElement.innerText = "✅ تم النسخ!";
        setTimeout(() => btnElement.innerText = originalText, 2000);
    });
}

// دالة إظهار/إخفاء كلمة المرور
function togglePassword(inputId, iconElement) {
    const input = document.getElementById(inputId);
    if (input.type === "password") {
        input.type = "text";
        iconElement.innerText = "🙈";
    } else {
        input.type = "password";
        iconElement.innerText = "👁️";
    }
}

// دالة لتوليد صوت Beep باستخدام Web Audio API
function playBeep() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 800; // التردد (Hz)
    gain.gain.value = 0.1; // مستوى الصوت (منخفض لتجنب الإزعاج)
    osc.start();
    osc.stop(ctx.currentTime + 0.15); // المدة (ثانية)
}

// إعادة التطبيق للوضع الافتراضي
function resetApp() {
    // إخفاء النوافذ
    feedbackModal.classList.add('hidden');
    passwordModal.classList.add('hidden');
    simulationArea.classList.add('hidden');
    passwordArea.classList.add('hidden');
    sqliArea.classList.add('hidden');
    xssArea.classList.add('hidden');
    xssModal.classList.add('hidden');
    sqliModal.classList.add('hidden');
    mitmArea.classList.add('hidden');
    mitmModal.classList.add('hidden');
    emailArea.classList.add('hidden');
    emailModal.classList.add('hidden');
    ransomwareArea.classList.add('hidden');
    ransomwareScreen.classList.add('hidden');
    ransomwareModal.classList.add('hidden');
    privacyArea.classList.add('hidden');
    privacyModal.classList.add('hidden');
    permissionsArea.classList.add('hidden');
    permissionsModal.classList.add('hidden');
    ddosArea.classList.add('hidden');
    ddosModal.classList.add('hidden');
    cookiesArea.classList.add('hidden');
    cookiesModal.classList.add('hidden');
    wifiArea.classList.add('hidden');
    desktopArea.classList.add('hidden');
    if (desktopClockInterval) clearInterval(desktopClockInterval);
    wifiModal.classList.add('hidden');
    eduModal.classList.add('hidden');
    pwdGenModal.classList.add('hidden');
    certificateModal.classList.add('hidden');
    quizModal.classList.add('hidden');
    document.getElementById('complete-profile-modal').classList.add('hidden');
    document.getElementById('profile-page').classList.add('hidden');
    
    // إظهار القائمة الرئيسية
    dashboard.classList.remove('hidden');
    
    // تفريغ حقول النموذج
    fakeForm.reset();
    passwordForm.reset();
    sqliForm.reset();
    xssForm.reset();
    
    // إعادة تعيين عداد المحاولات
    attempts = 0;
    phishingError.classList.add('hidden');

    // إعادة تعيين قائمة التعليقات للوضع الافتراضي
    commentsList.innerHTML = '<div class="comment">👤 <strong>مدير الموقع:</strong> مرحباً بكم في مدونتنا التقنية!</div>';

    // إعادة تعيين MITM
    document.getElementById('mitm-sniffer-screen').innerHTML = '>_ listening on wlan0...<br>>_ waiting for packets...';
    document.getElementById('server-screen').innerHTML = 'بانتظار البيانات...';
    document.getElementById('mitm-data-input').value = '';
    document.getElementById('mitm-packet').className = 'packet';

    // إعادة تعيين DDoS
    document.getElementById('target-server').innerText = '🖥️';
    document.getElementById('target-server').classList.remove('server-shaking');
    document.getElementById('server-status-text').innerText = 'متصل (Online)';
    document.getElementById('server-status-text').style.color = '#27ae60';
    document.getElementById('server-load-bar').style.width = '10%';
    document.getElementById('server-load-bar').style.background = '#27ae60';
    document.getElementById('cpu-usage').innerText = '10%';

    // إعادة تعيين Cookies
    document.getElementById('cookie-login-view').classList.remove('hidden');
    document.getElementById('cookie-session-view').classList.add('hidden');
    document.getElementById('attacker-console').innerHTML = '>_ listening...';

    // إعادة تعيين Wi-Fi
    document.getElementById('wifi-connection-status').innerText = '';

    terminalOutput.innerHTML = '>_ بانتظار الهدف...<span class="cursor"></span>';
    crackTimeDisplay.innerText = '';
    sqliResult.style.display = 'none';
    typingSound.pause();
    typingSound.currentTime = 0;
}

// دالة إظهار التنبيه المخصص
function showCustomAlert(message, type = 'info', callback = null) {
    const modal = document.getElementById('custom-alert-modal');
    const msgElem = document.getElementById('custom-alert-message');
    const iconElem = document.getElementById('custom-alert-icon');
    
    msgElem.innerText = message;
    alertCallback = callback;
    
    if (type === 'success') {
        iconElem.innerText = '✅';
        iconElem.style.color = '#27ae60';
    } else if (type === 'error') {
        iconElem.innerText = '❌';
        iconElem.style.color = '#c0392b';
    } else {
        iconElem.innerText = '⚠️';
        iconElem.style.color = '#f39c12';
    }
    
    modal.classList.remove('hidden');
}

function closeCustomAlert() {
    document.getElementById('custom-alert-modal').classList.add('hidden');
    if (alertCallback) {
        alertCallback();
        alertCallback = null;
    }
}

// --- إدارة الوضع الليلي (Dark Mode) ---
function updateDarkModeBtnUI(isDark) {
    const btn = document.getElementById('dark-mode-btn');
    if (btn) {
        if (isDark) {
            btn.innerText = getTranslation('nav_lightmode');
            btn.style.background = '#f1c40f';
            btn.style.color = '#333';
        } else {
            btn.innerText = getTranslation('nav_darkmode');
            btn.style.background = '#34495e';
            btn.style.color = '#fff';
        }
    }
}

function applySystemTheme() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.body.classList.add('dark-mode');
        updateDarkModeBtnUI(true);
    } else {
        document.body.classList.remove('dark-mode');
        updateDarkModeBtnUI(false);
    }
}

function setAutoTheme() {
    localStorage.removeItem('darkMode');
    applySystemTheme();
    showCustomAlert('✅ تم تفعيل الوضع التلقائي (حسب النظام)', 'success');
}

// تبديل الوضع الليلي (يدوي)
function toggleDarkMode() {
    if (document.body.classList.contains('dark-mode')) {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('darkMode', 'disabled');
        updateDarkModeBtnUI(false);
    } else {
        document.body.classList.add('dark-mode');
        localStorage.setItem('darkMode', 'enabled');
        updateDarkModeBtnUI(true);
    }
}

// التحقق من التفضيل عند التحميل
const savedTheme = localStorage.getItem('darkMode');
if (savedTheme === 'enabled') {
    document.body.classList.add('dark-mode');
    updateDarkModeBtnUI(true);
} else if (savedTheme === 'disabled') {
    document.body.classList.remove('dark-mode');
    updateDarkModeBtnUI(false);
} else {
    applySystemTheme();
}

// مراقبة تغييرات النظام
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem('darkMode')) {
            applySystemTheme();
        }
    });
}

// التحقق من الإكمال عند التحميل
checkCompletion();
updateDashboardUI();

// تصفية السيناريوهات في نافذة التعليم
function filterScenarios() {
    const input = document.getElementById('scenario-search');
    const filter = input.value.toLowerCase();
    const items = document.getElementsByClassName('scenario-item');

    for (let i = 0; i < items.length; i++) {
        const h4 = items[i].getElementsByTagName('h4')[0];
        const p = items[i].getElementsByTagName('p')[0];
        const textValue = (h4.textContent || h4.innerText) + " " + (p.textContent || p.innerText);
        
        if (textValue.toLowerCase().indexOf(filter) > -1) {
            items[i].style.display = "";
        } else {
            items[i].style.display = "none";
        }
    }
}

// --- نظام تعدد اللغات (Localization) ---
const appTranslations = {
    ar: {
        appName: "أمان تك",
        subtitle: "تعلم الأمن السيبراني بالممارسة",
        nav_intro: "📚 مقدمة في الأمن السيبراني",
        nav_pwdgen: "🛠️ مولد كلمات المرور",
        nav_darkmode: "🌙 الوضع الليلي",
        nav_lightmode: "☀️ الوضع النهاري",
        nav_auto: "⚙️ تلقائي",
        nav_cert: "🏆 طباعة الشهادة",
        nav_admin: "🛠️ لوحة الإدارة",
        admin_panel_title: "🛠️ لوحة تحكم المسؤول",
        admin_user: "المستخدم",
        admin_xp: "النقاط (XP)",
        admin_progress: "التقدم",
        admin_actions: "إجراءات",
        admin_history_btn: "سجل الدخول 📜",
        admin_reset_btn: "تصفير التقدم 🔄",
        admin_history_title: "سجل دخول المستخدم",
        admin_history_date: "التاريخ والوقت",
        admin_history_ip: "عنوان IP",
        admin_history_empty: "لا يوجد سجلات دخول حالياً",
        admin_total_users: "إجمالي المستخدمين:",
        admin_total_xp: "إجمالي النقاط (XP):",
        admin_block_btn: "حظر الحساب 🛑",
        admin_unblock_btn: "إلغاء الحظر ✅",
        auth_blocked_err: "❌ هذا الحساب محظور حالياً، يرجى مراجعة المسؤول.",
        btn_profile: "👤 ملفي",
        btn_logout: "تسجيل خروج 🚪",
        auth_login_tab: "تسجيل دخول",
        auth_register_tab: "حساب جديد",
        auth_login_title: "مرحباً بعودتك 👋",
        auth_login_btn: "دخول",
        auth_register_title: "إنشاء حساب جديد 🚀",
        auth_register_btn: "تسجيل",
        auth_remember: "تذكرني",
        auth_forgot: "نسيت كلمة المرور؟",
        ph_username_email: "اسم المستخدم أو البريد الإلكتروني",
        ph_password: "كلمة المرور",
        ph_username: "اسم المستخدم",
        ph_email: "البريد الإلكتروني",
        ph_confirm: "تأكيد كلمة المرور",
        ph_fullname: "الاسم الكامل",
        ph_new_password: "كلمة المرور الجديدة (اتركه فارغاً للإبقاء)",
        profile_title: "👤 تعديل الملف الشخصي",
        gender_male: "ذكر",
        gender_female: "أنثى",
        btn_save: "حفظ التغييرات",
        btn_back: "عودة",
        btn_export: "📂 تصدير بياناتي",
        btn_import: "📥 استيراد بيانات",
        btn_delete_acc: "🗑️ حذف الحساب",
        dash_title: "اختر سيناريو للتعلم:",
        ph_search_scenarios: "🔍 ابحث عن سيناريو...",
        btn_start: "بدء المحاكاة",
        btn_completed: "✅ مكتمل (إعادة؟)",
        welcome_msg: "مرحباً،",
        card_phishing_title: "🎣 التصيد الاحتيالي (Phishing)",
        card_phishing_desc: "حاول اكتشاف الصفحة المزيفة قبل أن تقع في الفخ.",
        card_password_title: "🔒 كلمات المرور الضعيفة",
        card_password_desc: "شاهد كيف يتم كسر كلمات المرور البسيطة في ثوانٍ.",
        card_sqli_title: "💉 حقن SQL (SQL Injection)",
        card_sqli_desc: "تعلم كيف يخترق المهاجمون قواعد البيانات.",
        card_xss_title: "🌐 ثغرة XSS (Cross-Site Scripting)",
        card_xss_desc: "جرب حقن أكواد JavaScript في الموقع.",
        card_mitm_title: "🕵️ هجوم الوسيط (MITM)",
        card_mitm_desc: "شاهد كيف يتم اعتراض البيانات عبر الشبكات غير الآمنة.",
        card_email_title: "🎭 الهندسة الاجتماعية",
        card_email_desc: "هل يمكنك تمييز رسائل البريد الإلكتروني المزيفة؟",
        card_ransomware_title: "🦠 برمجيات الفدية (Ransomware)",
        card_ransomware_desc: "ماذا يحدث عندما تقوم بتحميل ملف مشبوه؟",
        card_privacy_title: "📱 خصوصية التواصل الاجتماعي",
        card_privacy_desc: "ما هي مخاطر مشاركة الكثير من المعلومات؟",
        card_permissions_title: "📱 أذونات التطبيقات",
        card_permissions_desc: "لماذا يطلب تطبيق 'المصباح' الوصول لجهات اتصالك؟",
        card_ddos_title: "🚫 هجوم حجب الخدمة (DDoS)",
        card_ddos_desc: "كيف يمكن لجيش من الأجهزة تعطيل خادم عملاق؟",
        card_cookies_title: "🍪 سرقة الكوكيز (Session Hijacking)",
        card_cookies_desc: "كيف يمكن للمخترق سرقة جلستك والدخول بحسابك؟",
        card_wifi_title: "📡 شبكات الواي فاي العامة",
        card_wifi_desc: "لماذا يجب الحذر عند استخدام واي فاي المقاهي والمطارات؟",
        card_desktop_title: "💻 محاكاة سطح المكتب",
        card_desktop_desc: "تجربة بيئة سطح مكتب وهمية للتعرف على الملفات المشبوهة.",
        footer_contact: "تواصل معنا عبر البريد",
        btn_change_pic: "📸 تغيير الصورة الشخصية",
        cert_title: "شهادة إتمام التدريب",
        cert_presented_to: "تمنح Aman Tech هذه الشهادة إلى:",
        cert_body: "لإتمامه بنجاح جميع سيناريوهات التدريب العملي على الهجمات السيبرانية وطرق الحماية منها.",
        cert_date: "التاريخ",
        cert_signature: "التوقيع",
        btn_print: "🖨️ طباعة",
        btn_close: "إغلاق",
        btn_share: "📤 مشاركة"
    },
    fr: {
        appName: "Aman Tech",
        subtitle: "Apprenez la cybersécurité par la pratique",
        nav_intro: "📚 Intro à la cybersécurité",
        nav_pwdgen: "🛠️ Générateur de MDP",
        nav_darkmode: "🌙 Mode Sombre",
        nav_lightmode: "☀️ Mode Clair",
        nav_auto: "⚙️ Auto",
        nav_cert: "🏆 Certificat",
        btn_profile: "👤 Profil",
        btn_logout: "Déconnexion 🚪",
        auth_login_tab: "Connexion",
        auth_register_tab: "Inscription",
        auth_login_title: "Bon retour 👋",
        auth_login_btn: "Entrer",
        auth_register_title: "Créer un compte 🚀",
        auth_register_btn: "S'inscrire",
        auth_remember: "Se souvenir de moi",
        auth_forgot: "Mot de passe oublié ?",
        ph_username_email: "Nom d'utilisateur ou Email",
        ph_password: "Mot de passe",
        ph_username: "Nom d'utilisateur",
        ph_email: "Email",
        ph_confirm: "Confirmer le mot de passe",
        ph_fullname: "Nom complet",
        ph_new_password: "Nouveau mot de passe (laisser vide pour conserver)",
        profile_title: "👤 Modifier le profil",
        gender_male: "Homme",
        gender_female: "Femme",
        btn_save: "Enregistrer",
        btn_back: "Retour",
        btn_export: "📂 Exporter mes données",
        btn_import: "📥 Importer des données",
        btn_delete_acc: "🗑️ Supprimer le compte",
        dash_title: "Choisissez un scénario :",
        ph_search_scenarios: "🔍 Rechercher un scénario...",
        btn_start: "Commencer",
        btn_completed: "✅ Terminé (Refaire ?)",
        welcome_msg: "Bienvenue,",
        card_phishing_title: "🎣 Hameçonnage (Phishing)",
        card_phishing_desc: "Détectez la fausse page avant de tomber dans le piège.",
        card_password_title: "🔒 Mots de passe faibles",
        card_password_desc: "Voyez comment les mots de passe simples sont craqués.",
        card_sqli_title: "💉 Injection SQL",
        card_sqli_desc: "Apprenez comment les attaquants piratent les bases de données.",
        card_xss_title: "🌐 Faille XSS",
        card_xss_desc: "Essayez d'injecter du code JavaScript.",
        card_mitm_title: "🕵️ Attaque MITM",
        card_mitm_desc: "Voyez comment les données sont interceptées.",
        card_email_title: "🎭 Ingénierie sociale",
        card_email_desc: "Pouvez-vous repérer les faux emails ?",
        card_ransomware_title: "🦠 Ransomware",
        card_ransomware_desc: "Que se passe-t-il si vous téléchargez un fichier suspect ?",
        card_privacy_title: "📱 Confidentialité sociale",
        card_privacy_desc: "Les risques de trop partager d'informations.",
        card_permissions_title: "📱 Permissions d'app",
        card_permissions_desc: "Pourquoi une lampe de poche veut vos contacts ?",
        card_ddos_title: "🚫 Attaque DDoS",
        card_ddos_desc: "Comment une armée d'appareils peut bloquer un serveur.",
        card_cookies_title: "🍪 Vol de Cookies",
        card_cookies_desc: "Comment un pirate peut voler votre session.",
        card_wifi_title: "📡 Wi-Fi Public",
        card_wifi_desc: "Pourquoi se méfier du Wi-Fi des cafés ?",
        card_desktop_title: "💻 Simulation de Bureau",
        card_desktop_desc: "Expérience de bureau virtuel pour identifier les fichiers suspects.",
        footer_contact: "Contactez-nous par email",
        cert_title: "Certificat d'achèvement",
        btn_change_pic: "📸 Changer la photo de profil",
        cert_presented_to: "Aman Tech décerne ce certificat à :",
        cert_body: "Pour avoir terminé avec succès tous les scénarios de formation pratique sur les cyberattaques et les méthodes de protection.",
        cert_date: "Date",
        cert_signature: "Signature",
        btn_print: "🖨️ Imprimer",
        btn_close: "Fermer",
        btn_share: "📤 Partager"
    },
    en: {
        appName: "Aman Tech",
        subtitle: "Learn Cybersecurity by Practice",
        nav_intro: "📚 Intro to Cybersecurity",
        nav_pwdgen: "🛠️ Password Gen",
        nav_darkmode: "🌙 Dark Mode",
        nav_lightmode: "☀️ Light Mode",
        nav_auto: "⚙️ Auto",
        nav_cert: "🏆 Certificate",
        btn_profile: "👤 Profile",
        btn_logout: "Logout 🚪",
        auth_login_tab: "Login",
        auth_register_tab: "Register",
        auth_login_title: "Welcome Back 👋",
        auth_login_btn: "Login",
        auth_register_title: "Create Account 🚀",
        auth_register_btn: "Register",
        auth_remember: "Remember me",
        auth_forgot: "Forgot Password?",
        ph_username_email: "Username or Email",
        ph_password: "Password",
        ph_username: "Username",
        ph_email: "Email",
        ph_confirm: "Confirm Password",
        ph_fullname: "Full Name",
        ph_new_password: "New Password (leave empty to keep)",
        profile_title: "👤 Edit Profile",
        gender_male: "Male",
        gender_female: "Female",
        btn_save: "Save Changes",
        btn_back: "Back",
        btn_export: "📂 Export Data",
        btn_import: "📥 Import Data",
        btn_delete_acc: "🗑️ Delete Account",
        dash_title: "Choose a scenario:",
        ph_search_scenarios: "🔍 Search for a scenario...",
        btn_start: "Start Simulation",
        btn_completed: "✅ Completed (Retry?)",
        welcome_msg: "Welcome,",
        card_phishing_title: "🎣 Phishing",
        card_phishing_desc: "Spot the fake page before you fall for it.",
        card_password_title: "🔒 Weak Passwords",
        card_password_desc: "See how simple passwords are cracked in seconds.",
        card_sqli_title: "💉 SQL Injection",
        card_sqli_desc: "Learn how attackers hack databases.",
        card_xss_title: "🌐 XSS Vulnerability",
        card_xss_desc: "Try injecting JavaScript code.",
        card_mitm_title: "🕵️ MITM Attack",
        card_mitm_desc: "See how data is intercepted over insecure networks.",
        card_email_title: "🎭 Social Engineering",
        card_email_desc: "Can you spot fake emails?",
        card_ransomware_title: "🦠 Ransomware",
        card_ransomware_desc: "What happens when you download a suspicious file?",
        card_privacy_title: "📱 Social Privacy",
        card_privacy_desc: "Risks of sharing too much information.",
        card_permissions_title: "📱 App Permissions",
        card_permissions_desc: "Why does a flashlight app need your contacts?",
        card_ddos_title: "🚫 DDoS Attack",
        card_ddos_desc: "How a botnet can crash a giant server.",
        card_cookies_title: "🍪 Session Hijacking",
        card_cookies_desc: "How a hacker can steal your session.",
        card_wifi_title: "📡 Public Wi-Fi",
        card_wifi_desc: "Why you should be careful at cafes and airports.",
        card_desktop_title: "💻 Desktop Simulation",
        card_desktop_desc: "Virtual desktop experience to identify suspicious files.",
        footer_contact: "Contact us via Email",
        cert_title: "Certificate of Completion",
        btn_change_pic: "📸 Change Profile Picture",
        cert_presented_to: "Aman Tech presents this certificate to:",
        cert_body: "For successfully completing all practical training scenarios on cyber attacks and protection methods.",
        cert_date: "Date",
        cert_signature: "Signature",
        btn_print: "🖨️ Print",
        btn_close: "Close",
        btn_share: "📤 Share"
    },
    es: {
        appName: "Aman Tech",
        subtitle: "Aprende Ciberseguridad con la Práctica",
        nav_intro: "📚 Intro a Ciberseguridad",
        nav_pwdgen: "🛠️ Generador de Contraseñas",
        nav_darkmode: "🌙 Modo Oscuro",
        nav_lightmode: "☀️ Modo Claro",
        nav_auto: "⚙️ Auto",
        nav_cert: "🏆 Certificado",
        btn_profile: "👤 Perfil",
        btn_logout: "Cerrar Sesión 🚪",
        auth_login_tab: "Iniciar Sesión",
        auth_register_tab: "Registrarse",
        auth_login_title: "Bienvenido de nuevo 👋",
        auth_login_btn: "Entrar",
        auth_register_title: "Crear Cuenta 🚀",
        auth_register_btn: "Registrarse",
        auth_remember: "Recuérdame",
        auth_forgot: "¿Olvidaste tu contraseña?",
        ph_username_email: "Usuario o Correo",
        ph_password: "Contraseña",
        ph_username: "Usuario",
        ph_email: "Correo",
        ph_confirm: "Confirmar Contraseña",
        ph_fullname: "Nombre Completo",
        ph_new_password: "Nueva Contraseña (dejar vacío para mantener)",
        profile_title: "👤 Editar Perfil",
        gender_male: "Masculino",
        gender_female: "Femenino",
        btn_save: "Guardar Cambios",
        btn_back: "Volver",
        btn_export: "📂 Exportar Datos",
        btn_import: "📥 Importar Datos",
        btn_delete_acc: "🗑️ Eliminar Cuenta",
        dash_title: "Elige un escenario:",
        ph_search_scenarios: "🔍 Buscar un escenario...",
        btn_start: "Iniciar Simulación",
        btn_completed: "✅ Completado (¿Reintentar?)",
        welcome_msg: "Bienvenido,",
        card_phishing_title: "🎣 Phishing",
        card_phishing_desc: "Detecta la página falsa antes de caer en la trampa.",
        card_password_title: "🔒 Contraseñas Débiles",
        card_password_desc: "Mira cómo se descifran contraseñas simples en segundos.",
        card_sqli_title: "💉 Inyección SQL",
        card_sqli_desc: "Aprende cómo los atacantes hackean bases de datos.",
        card_xss_title: "🌐 Vulnerabilidad XSS",
        card_xss_desc: "Intenta inyectar código JavaScript.",
        card_mitm_title: "🕵️ Ataque MITM",
        card_mitm_desc: "Mira cómo se interceptan datos en redes inseguras.",
        card_email_title: "🎭 Ingeniería Social",
        card_email_desc: "¿Puedes detectar correos falsos?",
        card_ransomware_title: "🦠 Ransomware",
        card_ransomware_desc: "¿Qué pasa si descargas un archivo sospechoso?",
        card_privacy_title: "📱 Privacidad Social",
        card_privacy_desc: "Riesgos de compartir demasiada información.",
        card_permissions_title: "📱 Permisos de App",
        card_permissions_desc: "¿Por qué una linterna necesita tus contactos?",
        card_ddos_title: "🚫 Ataque DDoS",
        card_ddos_desc: "Cómo una botnet puede colapsar un servidor.",
        card_cookies_title: "🍪 Robo de Cookies",
        card_cookies_desc: "Cómo un hacker puede robar tu sesión.",
        card_wifi_title: "📡 Wi-Fi Público",
        card_wifi_desc: "¿Por qué tener cuidado en cafeterías y aeropuertos?",
        card_desktop_title: "💻 Simulación de Escritorio",
        card_desktop_desc: "Experiencia de escritorio virtual para identificar archivos sospechosos.",
        footer_contact: "Contáctenos por correo",
        cert_title: "Certificado de Finalización",
        btn_change_pic: "📸 Cambiar Foto de Perfil",
        cert_presented_to: "Aman Tech otorga este certificado a:",
        cert_body: "Por completar con éxito todos los escenarios de capacitación práctica sobre ciberataques y métodos de protección.",
        cert_date: "Fecha",
        cert_signature: "Firma",
        btn_print: "🖨️ Imprimir",
        btn_close: "Cerrar",
        btn_share: "📤 Compartir"
    }
};

function getTranslation(key) {
    const lang = localStorage.getItem('appLang') || 'ar';
    return (appTranslations[lang] && appTranslations[lang][key]) ? appTranslations[lang][key] : key;
}

function changeLanguage(lang) {
    const t = appTranslations[lang];
    if (!t) return;

    // حفظ التفضيل أولاً لضمان أن الدوال الأخرى (مثل getTranslation) تقرأ اللغة الجديدة
    localStorage.setItem('appLang', lang);

    // تحديث خصائص الصفحة (الاتجاه والعنوان)
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t.appName} | ${t.subtitle}`;

    // تحديث جميع العناصر التي تحتوي على data-i18n
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) {
            el.innerText = t[key];
        }
    });

    // تحديث جميع العناصر التي تحتوي على data-i18n-placeholder
    const inputs = document.querySelectorAll('[data-i18n-placeholder]');
    inputs.forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (t[key]) {
            el.placeholder = t[key];
        }
    });

    // تحديث النصوص الديناميكية (مثل زر الوضع الليلي)
    updateDarkModeBtnUI(document.body.classList.contains('dark-mode'));
    
    // تحديث رسالة الترحيب إذا كان المستخدم مسجلاً
    const currentUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (currentUser) {
        const welcomeMsg = document.getElementById('welcome-msg');
        if (welcomeMsg) welcomeMsg.innerText = `${t.welcome_msg} ${currentUser}`;
    }

    // تحديث أزرار البطاقات المكتملة
    updateDashboardUI();

    // تحديث القائمة المنسدلة (Custom Dropdown)
    const flagElem = document.getElementById('current-lang-flag');
    const nameElem = document.getElementById('current-lang-name');
    const langData = {
        'ar': { flag: '🇸🇦', name: 'العربية' },
        'en': { flag: '🇺🇸', name: 'English' },
        'fr': { flag: '🇫🇷', name: 'Français' },
        'es': { flag: '🇪🇸', name: 'Español' }
    };
    if (flagElem && langData[lang]) flagElem.innerText = langData[lang].flag;
    if (nameElem && langData[lang]) nameElem.innerText = langData[lang].name;

    // حفظ التفضيل
    localStorage.setItem('appLang', lang);
}

function initLanguage() {
    const savedLang = localStorage.getItem('appLang');
    // إذا لم يوجد تفضيل محفوظ، نستخدم لغة المتصفح، وإلا نستخدم المحفوظ
    const defaultLang = savedLang || (navigator.language.startsWith('ar') ? 'ar' : (navigator.language.startsWith('fr') ? 'fr' : 'en'));
    changeLanguage(defaultLang);
}

// دوال القائمة المنسدلة المخصصة
function toggleLangDropdown() {
    document.getElementById('lang-dropdown-content').classList.toggle('show');
}

function selectLanguage(lang) {
    changeLanguage(lang);
    document.getElementById('lang-dropdown-content').classList.remove('show');
}

// إغلاق القائمة عند النقر خارجها
window.addEventListener('click', function(e) {
    if (!e.target.matches('.dropdown-btn') && !e.target.closest('.dropdown-btn')) {
        const dropdown = document.getElementById('lang-dropdown-content');
        if (dropdown && dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
        }
    }
});

// تهيئة اللغة عند البدء
initLanguage();

function validateForgotEmail() {
    const emailInput = document.getElementById('forgot-email-input');
    const email = emailInput.value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (emailRegex.test(email)) {
        document.getElementById('forgot-password-modal').classList.add('hidden');
        showCustomAlert('تم إرسال رابط الاستعادة (محاكاة)!', 'success');
        emailInput.value = '';
        emailInput.style.borderColor = '#ccc';
    } else {
        showCustomAlert('الرجاء إدخال بريد إلكتروني صحيح (مثال: user@example.com)', 'error');
        emailInput.style.borderColor = 'red';
        emailInput.focus();
    }
}

function reportPhishingEmail() {
    // محاكاة التصرف الصحيح
    showCustomAlert('أحسنت! 🌟 هذا هو التصرف الصحيح. دائماً قم بالإبلاغ عن الرسائل المشبوهة.', 'success');
    setTimeout(() => { resetApp(); }, 3000);
}

function reportPhishingEmail() {
    // محاكاة التصرف الصحيح
    showCustomAlert('أحسنت! 🌟 هذا هو التصرف الصحيح. دائماً قم بالإبلاغ عن الرسائل المشبوهة.', 'success');
    setTimeout(() => { resetApp(); }, 3000);
}

function filterDashboardScenarios() {
    const input = document.getElementById('dashboard-search');
    const filter = input.value.toLowerCase();
    const cards = document.querySelectorAll('.card-grid .card');

    cards.forEach(card => {
        const h3 = card.querySelector('h3');
        const p = card.querySelector('p');
        const textValue = (h3.innerText + " " + p.innerText).toLowerCase();

        if (textValue.includes(filter)) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
}

// دوال محاكاة سطح المكتب
function toggleStartMenu() {
    document.getElementById('start-menu').classList.toggle('hidden');
}

function updateDesktopClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const clock = document.getElementById('desktop-clock');
    if(clock) clock.innerText = timeString;
}

function openFakeWindow(type) {
    const win = document.getElementById('fake-window');
    const title = document.getElementById('window-title');
    const content = document.getElementById('window-content');
    
    win.classList.remove('hidden');
    if (type === 'documents') {
        title.innerText = 'My Documents';
        content.innerHTML = '<p>📂 مجلد المستندات فارغ حالياً.</p>';
    } else if (type === 'browser') {
        title.innerText = 'Internet Browser';
        content.innerHTML = '<p>🌐 المتصفح قيد الإنشاء...</p>';
    } else if (type === 'trash') {
        title.innerText = 'Recycle Bin';
        content.innerHTML = '<p>🗑️ سلة المحذوفات فارغة.</p>';
    } else if (type === 'settings') {
        title.innerText = 'Settings';
        content.innerHTML = '<p>⚙️ الإعدادات غير متاحة في الوضع التجريبي.</p>';
    } else if (type === 'calculator') {
        title.innerText = 'Calculator';
        calcInput = "";
        content.innerHTML = `
            <div class="calc-container">
                <input type="text" id="calc-display" readonly value="0">
                <div class="calc-buttons">
                    <button class="calc-btn clear" onclick="calcClear()">C</button>
                    <button class="calc-btn operator" onclick="calcAppend('/')">÷</button>
                    <button class="calc-btn" onclick="calcAppend('7')">7</button>
                    <button class="calc-btn" onclick="calcAppend('8')">8</button>
                    <button class="calc-btn" onclick="calcAppend('9')">9</button>
                    <button class="calc-btn operator" onclick="calcAppend('*')">×</button>
                    <button class="calc-btn" onclick="calcAppend('4')">4</button>
                    <button class="calc-btn" onclick="calcAppend('5')">5</button>
                    <button class="calc-btn" onclick="calcAppend('6')">6</button>
                    <button class="calc-btn operator" onclick="calcAppend('-')">-</button>
                    <button class="calc-btn" onclick="calcAppend('1')">1</button>
                    <button class="calc-btn" onclick="calcAppend('2')">2</button>
                    <button class="calc-btn" onclick="calcAppend('3')">3</button>
                    <button class="calc-btn operator" onclick="calcAppend('+')">+</button>
                    <button class="calc-btn" onclick="calcAppend('0')" style="grid-column: span 2;">0</button>
                    <button class="calc-btn" onclick="calcAppend('.')">.</button>
                    <button class="calc-btn equal" onclick="calcResult()">=</button>
                </div>
            </div>
        `;
    }
    
    // إغلاق قائمة ابدأ إذا كانت مفتوحة
    document.getElementById('start-menu').classList.add('hidden');
}

function closeFakeWindow() {
    document.getElementById('fake-window').classList.add('hidden');
}

// دوال الآلة الحاسبة
function calcAppend(val) {
    const display = document.getElementById('calc-display');
    if (calcInput === "" && val !== ".") {
        calcInput = val;
    } else {
        calcInput += val;
    }
    display.value = calcInput;
}

function calcClear() {
    calcInput = "";
    document.getElementById('calc-display').value = "0";
}

function calcResult() {
    try {
        const result = eval(calcInput); 
        document.getElementById('calc-display').value = result;
        calcInput = String(result);
    } catch (e) {
        document.getElementById('calc-display').value = "Error";
        calcInput = "";
    }
}
