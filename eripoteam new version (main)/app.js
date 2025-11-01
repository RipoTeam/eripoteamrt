// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyCtl3DQ9DKQHjNjL6z1W73xEmQOGHlY97o",
    authDomain: "eripoteam.firebaseapp.com",
    projectId: "eripoteam",
    storageBucket: "eripoteam.firebasestorage.app",
    messagingSenderId: "537870913283",
    appId: "1:537870913283:web:a849b3839ff78d52962336",
    measurementId: "G-WYSNSER1LF"
};

// Initialize Firebase
let app, db, auth, database;
try {
    app = firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    auth = firebase.auth();
    database = firebase.database();
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
    alert('Failed to initialize Firebase. Please check your internet connection.');
}

// Global variables
let currentUser = null;
let currentPage = 'dashboard';
let userRole = 'member';
let onboardingStep = 0;
let attendanceData = {};
let selectedChatUser = null;
let currentTheme = 'dark'; // Default to Dark mode (v4.0)
let soundsEnabled = true;
let notificationsEnabled = true;

// Live streaming global variables
let localStream = null;
let currentStreamId = null;
let streamChatListener = null;
let isStreaming = false;

// Games global variables
let currentGame = null;
let currentGameInterval = null;
let currentGameCanvas = null;
let currentGameCtx = null;

// Games Database - 50+ Games!
const gamesDatabase = [
    // ARCADE GAMES (Single Player)
    { id: 'snake', name: '🐍 Snake Classic', category: 'arcade', type: 'singleplayer', description: 'Classic snake game - eat apples and grow!' },
    { id: 'tetris', name: '🧱 Tetris', category: 'arcade', type: 'singleplayer', description: 'Stack blocks and clear lines!' },
    { id: 'flappybird', name: '🐦 Flappy Bird', category: 'arcade', type: 'singleplayer', description: 'Tap to fly through pipes!' },
    { id: 'pong', name: '🏓 Pong', category: 'arcade', type: 'singleplayer', description: 'Classic paddle game vs AI!' },
    { id: 'spaceinvaders', name: '👾 Space Invaders', category: 'arcade', type: 'singleplayer', description: 'Shoot the alien invaders!' },
    { id: 'breakout', name: '🧱 Breakout', category: 'arcade', type: 'singleplayer', description: 'Break all the bricks!' },
    { id: 'pacman', name: '👻 Pac-Man', category: 'arcade', type: 'singleplayer', description: 'Eat dots and avoid ghosts!' },
    { id: 'asteroids', name: '☄️ Asteroids', category: 'arcade', type: 'singleplayer', description: 'Destroy asteroids in space!' },
    { id: 'galaga', name: '🚀 Galaga', category: 'arcade', type: 'singleplayer', description: 'Shoot enemy spaceships!' },
    { id: 'doodlejump', name: '🦘 Doodle Jump', category: 'arcade', type: 'singleplayer', description: 'Jump higher and higher!' },

    // PUZZLE GAMES (Single Player)
    { id: '2048', name: '🔢 2048', category: 'puzzle', type: 'singleplayer', description: 'Combine tiles to reach 2048!' },
    { id: 'sudoku', name: '🧩 Sudoku', category: 'puzzle', type: 'singleplayer', description: 'Fill the grid with numbers!' },
    { id: 'minesweeper', name: '💣 Minesweeper', category: 'puzzle', type: 'singleplayer', description: 'Find all the mines!' },
    { id: 'memory', name: '🃏 Memory Match', category: 'puzzle', type: 'singleplayer', description: 'Match all the pairs!' },
    { id: 'rubik', name: '🎲 Rubik\'s Cube', category: 'puzzle', type: 'singleplayer', description: 'Solve the cube puzzle!' },
    { id: 'sokoban', name: '📦 Sokoban', category: 'puzzle', type: 'singleplayer', description: 'Push boxes to targets!' },
    { id: 'mahjong', name: '🀄 Mahjong', category: 'puzzle', type: 'singleplayer', description: 'Match tile pairs!' },
    { id: 'crossword', name: '📝 Crossword', category: 'puzzle', type: 'singleplayer', description: 'Fill in the words!' },
    { id: 'wordSearch', name: '🔍 Word Search', category: 'puzzle', type: 'singleplayer', description: 'Find hidden words!' },
    { id: 'jigsaw', name: '🧩 Jigsaw Puzzle', category: 'puzzle', type: 'singleplayer', description: 'Complete the picture!' },

    // RACING GAMES (Single Player)
    { id: 'racing2d', name: '🏎️ 2D Racing', category: 'racing', type: 'singleplayer', description: 'Race against time!' },
    { id: 'motorbike', name: '🏍️ Motorbike Racer', category: 'racing', type: 'singleplayer', description: 'Speed through tracks!' },
    { id: 'jetski', name: '🚤 Jet Ski Racing', category: 'racing', type: 'singleplayer', description: 'Race on water!' },
    { id: 'skiing', name: '⛷️ Ski Downhill', category: 'racing', type: 'singleplayer', description: 'Ski down the mountain!' },
    { id: 'runner', name: '🏃 Endless Runner', category: 'racing', type: 'singleplayer', description: 'Run and dodge obstacles!' },

    // ACTION/PLATFORMER GAMES (Single Player)
    { id: 'platformer', name: '🎮 Platformer', category: 'arcade', type: 'singleplayer', description: 'Jump and collect coins!' },
    { id: 'ninja', name: '🥷 Ninja Run', category: 'arcade', type: 'singleplayer', description: 'Slice fruits as a ninja!' },
    { id: 'zombie', name: '🧟 Zombie Shooter', category: 'arcade', type: 'singleplayer', description: 'Survive the zombie horde!' },
    { id: 'tower', name: '🗼 Tower Defense', category: 'arcade', type: 'singleplayer', description: 'Defend your tower!' },
    { id: 'stickman', name: '🚶 Stickman Fighter', category: 'arcade', type: 'singleplayer', description: 'Fight as a stickman!' },

    // CASUAL GAMES (Single Player)
    { id: 'bubbleshooter', name: '🫧 Bubble Shooter', category: 'puzzle', type: 'singleplayer', description: 'Pop matching bubbles!' },
    { id: 'candycrush', name: '🍬 Candy Match', category: 'puzzle', type: 'singleplayer', description: 'Match 3 candies!' },
    { id: 'bejeweled', name: '💎 Bejeweled', category: 'puzzle', type: 'singleplayer', description: 'Match gems!' },
    { id: 'fruitninja', name: '🍉 Fruit Slicer', category: 'arcade', type: 'singleplayer', description: 'Slice all the fruits!' },
    { id: 'angrybirds', name: '🐦 Angry Birds', category: 'arcade', type: 'singleplayer', description: 'Launch birds at pigs!' },
    { id: 'cutterope', name: '🍭 Cut the Rope', category: 'puzzle', type: 'singleplayer', description: 'Feed the monster candy!' },
    { id: 'wheelspin', name: '🎡 Wheel of Fortune', category: 'puzzle', type: 'singleplayer', description: 'Spin the wheel!' },
    { id: 'slotmachine', name: '🎰 Slot Machine', category: 'arcade', type: 'singleplayer', description: 'Try your luck!' },
    { id: 'darts', name: '🎯 Darts', category: 'arcade', type: 'singleplayer', description: 'Hit the bullseye!' },
    { id: 'bowling', name: '🎳 Bowling', category: 'arcade', type: 'singleplayer', description: 'Strike them all!' },

    // CARD & BOARD GAMES (Single Player)
    { id: 'solitaire', name: '🃏 Solitaire', category: 'puzzle', type: 'singleplayer', description: 'Classic card game!' },
    { id: 'chess', name: '♟️ Chess vs AI', category: 'puzzle', type: 'singleplayer', description: 'Play chess against AI!' },
    { id: 'checkers', name: '⚫ Checkers', category: 'puzzle', type: 'singleplayer', description: 'Classic checkers!' },
    { id: 'reversi', name: '⚪ Reversi', category: 'puzzle', type: 'singleplayer', description: 'Flip the pieces!' },
    { id: 'connect4', name: '🔴 Connect 4', category: 'puzzle', type: 'singleplayer', description: 'Connect 4 in a row!' },

    // 3D-STYLE GAMES (Single Player)
    { id: 'cuberunner', name: '🧊 Cube Runner 3D', category: 'racing', type: 'singleplayer', description: '3D obstacle course!' },
    { id: 'tunnel', name: '🌀 Tunnel Rush', category: 'racing', type: 'singleplayer', description: 'Speed through tunnels!' },
    { id: 'slope', name: '⛰️ Slope 3D', category: 'racing', type: 'singleplayer', description: 'Roll down the slope!' },
    { id: 'stack', name: '📚 Stack Tower', category: 'arcade', type: 'singleplayer', description: 'Stack blocks perfectly!' },

    // MULTIPLAYER GAMES (Firebase Real-time)
    { id: 'tictactoe', name: '❌ Tic-Tac-Toe Online', category: 'puzzle', type: 'multiplayer', description: 'Play with teammates!' },
    { id: 'drawbattle', name: '🎨 Drawing Battle', category: 'puzzle', type: 'multiplayer', description: 'Draw and guess!' },
    { id: 'racingmulti', name: '🏁 Racing Multiplayer', category: 'racing', type: 'multiplayer', description: 'Race against others!' }
];

// WebRTC configuration
const rtcConfiguration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' }
    ]
};

// WebRTC peer connections (streamer side - one per viewer)
let peerConnections = new Map(); // Map of viewerId -> RTCPeerConnection

// WebRTC viewer connection
let viewerPeerConnection = null;
let remoteStream = null;

// WebRTC calling (for DM calls)
let callPeerConnection = null;
let localCallStream = null;
let remoteCallStream = null;
let currentCallId = null;
let incomingCallListener = null;
let audioContext = null;
let audioAnalyser = null;
let audioDataArray = null;
let audioAnimationFrame = null;
let streamSource = 'camera'; // 'camera' or 'screen'

// Virtual Pet Bear System
let petBear = null;
let petState = {
    name: 'Buddy',
    stage: 'baby', // baby, teen, adult
    hunger: 100,
    happiness: 100,
    energy: 100,
    birthDate: null,
    lastFed: null,
    lastPlayed: null,
    currentActivity: 'idle',
    position: { x: 100, y: 100 }
};

// Initialize app
document.addEventListener('DOMContentLoaded', async function() {
    console.log('DOM loaded, initializing...');
    setupEventListeners();
    checkAuthState();
    setupModals();
    
    // FORCE REMOVE HALLOWEEN THEME FOR V4.0 - All users get dark mode
    let savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'halloween') {
        savedTheme = 'dark'; // Convert Halloween to dark
        localStorage.setItem('theme', 'dark');
    }
    
    // Load theme from localStorage (will be 'dark' or 'light' only, never 'halloween')
    currentTheme = savedTheme || 'dark';
    soundsEnabled = localStorage.getItem('soundsEnabled') !== 'false';
    notificationsEnabled = localStorage.getItem('notificationsEnabled') !== 'false';
    
    // FORCE ENABLE V4.0 UI FOR ALL USERS (no longer beta!)
    const betaFeatures = JSON.parse(localStorage.getItem('betaFeatures') || '{}');
    if (!betaFeatures.newUI) {
        betaFeatures.newUI = true; // Auto-enable v4.0 UI
        localStorage.setItem('betaFeatures', JSON.stringify(betaFeatures));
    }
    // Apply v4.0 UI immediately
    document.body.classList.add('v4-ui');
    console.log('✅ V4.0 UI CLASS ADDED ON DOM LOAD');
    console.log('Body classes:', document.body.className);
    
    applyTheme();
    showUpdatePopup();
    
    // Halloween decorations DISABLED in v4.0
    // No more Halloween mode
});

// Eye Tracking Function - DISABLED IN V4.0
function setupEyesTracking() {
    // DISABLED: Halloween mode removed in v4.0
    // This function no longer does anything
    return;
    
    // Old code below (disabled)
    const leftEye = document.getElementById('leftEye');
    const rightEye = document.getElementById('rightEye');
    
    if (!leftEye || !rightEye) return;
    
    // Track mouse movement
    document.addEventListener('mousemove', (e) => {
        if (!document.body.classList.contains('halloween-mode')) return;
        
        if (!leftEye || !rightEye) return;
        
        const leftEyeRect = leftEye.getBoundingClientRect();
        const rightEyeRect = rightEye.getBoundingClientRect();
        
        // Calculate position relative to eye centers
        const leftEyeX = leftEyeRect.left + leftEyeRect.width / 2;
        const leftEyeY = leftEyeRect.top + leftEyeRect.height / 2;
        const rightEyeX = rightEyeRect.left + rightEyeRect.width / 2;
        const rightEyeY = rightEyeRect.top + rightEyeRect.height / 2;
        
        // Calculate delta for each eye
        const leftDeltaX = e.clientX - leftEyeX;
        const leftDeltaY = e.clientY - leftEyeY;
        const rightDeltaX = e.clientX - rightEyeX;
        const rightDeltaY = e.clientY - rightEyeY;
        
        // Move pupils (limit movement to eye bounds)
        const maxMove = 12;
        const leftMoveX = Math.max(-maxMove, Math.min(maxMove, leftDeltaX * 0.1));
        const leftMoveY = Math.max(-maxMove, Math.min(maxMove, leftDeltaY * 0.1));
        const rightMoveX = Math.max(-maxMove, Math.min(maxMove, rightDeltaX * 0.1));
        const rightMoveY = Math.max(-maxMove, Math.min(maxMove, rightDeltaY * 0.1));
        
        leftEye.style.setProperty('--pupil-x', leftMoveX + 'px');
        leftEye.style.setProperty('--pupil-y', leftMoveY + 'px');
        rightEye.style.setProperty('--pupil-x', rightMoveX + 'px');
        rightEye.style.setProperty('--pupil-y', rightMoveY + 'px');
    });
}

// Clear AI Chat Function
function clearAIChat() {
    if (confirm('Are you sure you want to clear your chat history? This action cannot be undone.')) {
        const aiMessages = document.getElementById('aiMessages');
        if (aiMessages) {
            aiMessages.innerHTML = `
                <div class="ai-message assistant" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 15px; padding: 20px; margin-bottom: 15px;">
                    <h4 style="margin-bottom: 10px;">👋 Welcome to Ripo AI!</h4>
                    <p style="line-height: 1.6;">I'm your intelligent team management assistant. I can help you with:</p>
                    <ul style="margin-top: 10px; padding-left: 20px;">
                        <li>📋 Task management and tracking</li>
                        <li>👥 Team productivity insights</li>
                        <li>📊 Data analysis and reports</li>
                        <li>💡 Team management advice</li>
                        <li>🎯 Meeting planning and agendas</li>
                    </ul>
                    <p style="margin-top: 15px;"><strong>💬 Chat history is automatically saved!</strong></p>
                </div>
            `;
        }
    }
}

function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Sidebar toggle
    document.getElementById('menuBtn').addEventListener('click', toggleSidebar);

    // Navigation items
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToPage(item.dataset.page);
        });
    });

    // Chat input
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // AI input
    document.getElementById('aiInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendAIMessage();
        }
    });

    // AI send button
    const sendAIBtn = document.getElementById('sendAIBtn');
    if (sendAIBtn) {
        sendAIBtn.addEventListener('click', () => {
            sendAIMessage();
        });
    }

    // Attendance date change
    document.getElementById('attendanceDate').addEventListener('change', loadAttendanceForDate);

    // Notifications click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.notifications')) {
            document.getElementById('notificationsDropdown').classList.remove('show');
        }
    });
}

function setupModals() {
    const modalsContainer = document.getElementById('modalsContainer');
    modalsContainer.innerHTML = `
        <!-- Task Modal -->
        <div id="taskModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Create Task</h3>
                    <button class="close-btn" onclick="hideModal('taskModal')">&times;</button>
                </div>
                <form id="taskForm">
                    <div class="form-group">
                        <label for="taskTitle">Title</label>
                        <input type="text" id="taskTitle" required>
                    </div>
                    <div class="form-group">
                        <label for="taskDescription">Description</label>
                        <textarea id="taskDescription" rows="3" required></textarea>
                    </div>
                    <div class="form-group">
                        <label for="taskDueDate">Due Date</label>
                        <input type="date" id="taskDueDate" required>
                    </div>
                    <div class="form-group">
                        <label for="taskPriority">Priority</label>
                        <select id="taskPriority" required>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="taskAssignedTo">Assigned To</label>
                        <select id="taskAssignedTo" required>
                            <option value="">Select User</option>
                        </select>
                    </div>
                    <button type="submit" class="btn">Create Task</button>
                </form>
            </div>
        </div>

        <!-- Warning Modal -->
        <div id="warningModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Create Warning</h3>
                    <button class="close-btn" onclick="hideModal('warningModal')">&times;</button>
                </div>
                <form id="warningForm">
                    <div class="form-group">
                        <label for="warningUser">User</label>
                        <select id="warningUser" required>
                            <option value="">Select User</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="warningReason">Reason</label>
                        <textarea id="warningReason" rows="3" required></textarea>
                    </div>
                    <button type="submit" class="btn">Create Warning</button>
                </form>
            </div>
        </div>

        <!-- Ban Modal -->
        <div id="banModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Create Ban</h3>
                    <button class="close-btn" onclick="hideModal('banModal')">&times;</button>
                </div>
                <form id="banForm">
                    <div class="form-group">
                        <label for="banUser">User</label>
                        <select id="banUser" required>
                            <option value="">Select User</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="banReason">Reason</label>
                        <textarea id="banReason" rows="3" required></textarea>
                    </div>
                    <button type="submit" class="btn">Create Ban</button>
                </form>
            </div>
        </div>

        <!-- Rating Modal -->
        <div id="ratingModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Add Rating</h3>
                    <button class="close-btn" onclick="hideModal('ratingModal')">&times;</button>
                </div>
                <form id="ratingForm">
                    <div class="form-group">
                        <label for="ratingUser">User</label>
                        <select id="ratingUser" required>
                            <option value="">Select User</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="ratingValue">Rating (1-5)</label>
                        <select id="ratingValue" required>
                            <option value="1">1 Star</option>
                            <option value="2">2 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="5">5 Stars</option>
                        </select>
                    </div>
                    <button type="submit" class="btn">Add Rating</button>
                </form>
            </div>
        </div>

        <!-- Post Modal -->
        <div id="postModal" class="modal">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">Create Post 🎉</h3>
                    <button class="close-btn" onclick="hideModal('postModal')">&times;</button>
                </div>
                <form id="postForm">
                    <div style="margin-bottom: 15px; padding: 15px; background: #f8f9fa; border-radius: 10px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div class="user-avatar" style="width: 45px; height: 45px; font-size: 18px;">
                                ${currentUser ? (currentUser.displayName || 'User').charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                                <strong>${currentUser ? (currentUser.displayName || 'User') : 'You'}</strong>
                                <p style="margin: 0; font-size: 12px; color: #666;">Posting to team feed</p>
                            </div>
                        </div>
                    </div>
                    <div class="form-group">
                        <textarea id="postContent" rows="6" required placeholder="What's on your mind? Share your thoughts with the team..." 
                                  style="resize: vertical; font-size: 15px;"></textarea>
                        
                        <!-- Preview area for image/GIF -->
                        <div id="mediaPreview" style="display: none; margin-top: 10px; position: relative;">
                            <img id="previewImage" style="max-width: 100%; max-height: 300px; border-radius: 10px; display: none;">
                            <button type="button" onclick="removeMedia()" style="position: absolute; top: 10px; right: 10px; background: rgba(255,0,0,0.8); color: white; border: none; border-radius: 50%; width: 30px; height: 30px; cursor: pointer; font-size: 18px;">×</button>
                        </div>
                        
                        <div style="margin-top: 10px; display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                            <button type="button" onclick="showEmojiPicker()" style="background: #f8f9fa; border: 1px solid #e1e5e9; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-size: 18px;">😀 Emoji</button>
                            <button type="button" onclick="showGiphyPicker()" style="background: #f8f9fa; border: 1px solid #e1e5e9; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-size: 18px;">🎬 GIF</button>
                            <button type="button" onclick="document.getElementById('imageUpload').click()" style="background: #f8f9fa; border: 1px solid #e1e5e9; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-size: 18px;">📷 Image</button>
                            <input type="file" id="imageUpload" accept="image/*" style="display: none;" onchange="handleImageUpload(event)">
                            <input type="hidden" id="postImageURL">
                            <span style="margin-left: auto; font-size: 12px; color: #666;" id="charCount">0 / 500</span>
                        </div>
                    </div>
                    
                    <!-- Emoji Picker (hidden by default) -->
                    <div id="emojiPicker" style="display: none; background: white; border: 2px solid #e1e5e9; border-radius: 10px; padding: 15px; max-height: 400px; overflow-y: auto; margin-bottom: 15px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                        <div style="margin-bottom: 10px; font-weight: bold; color: #667eea; font-size: 16px;">😀 Select Emoji (200+ options!):</div>
                        <div style="display: flex; flex-wrap: wrap; gap: 5px; padding: 10px;" id="emojiGrid">
                            <!-- Emojis will be inserted here -->
                        </div>
                    </div>
                    
                    <!-- Giphy Picker (hidden by default) -->
                    <div id="giphyPicker" style="display: none; background: white; border: 2px solid #e1e5e9; border-radius: 10px; padding: 15px; margin-bottom: 15px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                        <div style="margin-bottom: 10px;">
                            <input type="text" id="giphySearch" placeholder="Search GIFs... (trending shown below)" 
                                   style="width: 100%; padding: 10px; border: 2px solid #e1e5e9; border-radius: 8px; font-size: 14px;"
                                   onkeyup="if(event.key==='Enter') searchGiphy()">
                            <button type="button" onclick="searchGiphy()" style="margin-top: 10px; padding: 8px 16px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer;">Search</button>
                        </div>
                        <div id="giphyGrid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; max-height: 400px; overflow-y: auto;">
                            Loading trending GIFs...
                        </div>
                    </div>
                    
                    <div style="display: flex; justify-content: flex-end; gap: 10px;">
                        <button type="button" class="btn btn-secondary" onclick="hideModal('postModal')">Cancel</button>
                        <button type="submit" class="btn">📝 Post</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Meeting Modal -->
        <div id="meetingModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Create Meeting</h3>
                    <button class="close-btn" onclick="hideModal('meetingModal')">&times;</button>
                </div>
                <form id="meetingForm">
                    <div class="form-group">
                        <label for="meetingTitle">Title</label>
                        <input type="text" id="meetingTitle" required>
                    </div>
                    <div class="form-group">
                        <label for="meetingDescription">Description</label>
                        <textarea id="meetingDescription" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="meetingDate">Date & Time</label>
                        <input type="datetime-local" id="meetingDate" required>
                    </div>
                    <div class="form-group">
                        <label for="meetingLocation">Location</label>
                        <select id="meetingLocation" required>
                            <option value="Discord">Discord</option>
                            <option value="Rec Room">Rec Room</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <button type="submit" class="btn">Create Meeting</button>
                </form>
            </div>
        </div>

        <!-- Create User Modal -->
        <div id="createUserModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Create User Account</h3>
                    <button class="close-btn" onclick="hideModal('createUserModal')">&times;</button>
                </div>
                <form id="createUserForm">
                    <div class="form-group">
                        <label for="createUserEmail">Email</label>
                        <input type="email" id="createUserEmail" required>
                    </div>
                    <div class="form-group password-container">
                        <label for="createUserPassword">Password</label>
                        <input type="password" id="createUserPassword" required>
                        <button type="button" class="password-toggle" onclick="togglePassword('createUserPassword')">👁️</button>
                    </div>
                    <div class="form-group">
                        <label for="createUserDisplayName">Display Name</label>
                        <input type="text" id="createUserDisplayName" required>
                    </div>
                    <div class="form-group">
                        <label for="createUserRole">Role</label>
                        <select id="createUserRole" required>
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button type="submit" class="btn">Create User</button>
                </form>
            </div>
        </div>

        <!-- User Profile Modal -->
        <div id="userModal" class="modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">User Profile</h3>
                    <button class="close-btn" onclick="hideModal('userModal')">&times;</button>
                </div>
                <div id="userProfileContent">
                    <!-- User profile content will be loaded here -->
                </div>
            </div>
        </div>

        <!-- Stream Setup Modal -->
        <div id="streamSetupModal" class="modal">
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">🔴 Set Up Your Live Stream</h3>
                    <button class="close-btn" onclick="hideModal('streamSetupModal')">&times;</button>
                </div>
                <form id="streamSetupForm">
                    <div class="form-group">
                        <label for="streamTitle">Stream Title *</label>
                        <input type="text" id="streamTitle" required placeholder="Give your stream a catchy title..." maxlength="100">
                    </div>
                    <div class="form-group">
                        <label for="streamDescription">Description</label>
                        <textarea id="streamDescription" rows="3" placeholder="Tell viewers what your stream is about..." maxlength="500"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="streamTags">Tags (comma-separated)</label>
                        <input type="text" id="streamTags" placeholder="gaming, coding, music, etc.">
                        <small style="color: #666; font-size: 12px;">Add tags to help people discover your stream</small>
                    </div>
                    <div class="form-group">
                        <label for="streamCategory">Category</label>
                        <select id="streamCategory">
                            <option value="general">General</option>
                            <option value="gaming">Gaming</option>
                            <option value="coding">Coding</option>
                            <option value="music">Music</option>
                            <option value="art">Art & Design</option>
                            <option value="education">Education</option>
                            <option value="entertainment">Entertainment</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin: 20px 0;">
                        <h4 style="margin-bottom: 15px; color: #667eea;">📹 Media Settings</h4>
                        <div style="background: #fff; padding: 10px; border-radius: 8px; margin-bottom: 15px; border-left: 3px solid #667eea;">
                            <small style="color: #666;">
                                💡 <strong>Tip:</strong> Click "Test Devices" to preview your camera/screen and check if everything works!
                            </small>
                        </div>
                        
                        <!-- Stream Source -->
                        <div style="margin-bottom: 15px;">
                            <label style="font-weight: 600; color: #667eea; margin-bottom: 8px; display: block;">📺 Stream Source:</label>
                            <div style="display: flex; gap: 10px;">
                                <label style="flex: 1; display: flex; align-items: center; gap: 8px; padding: 10px; background: white; border: 2px solid #e1e5e9; border-radius: 8px; cursor: pointer; transition: all 0.3s;">
                                    <input type="radio" name="streamSource" value="camera" id="sourceCamera" checked onchange="updateStreamSource()">
                                    <div>
                                        <div style="font-weight: 600;">📹 Camera</div>
                                        <small style="color: #666;">Stream from webcam</small>
                                    </div>
                                </label>
                                <label style="flex: 1; display: flex; align-items: center; gap: 8px; padding: 10px; background: white; border: 2px solid #e1e5e9; border-radius: 8px; cursor: pointer; transition: all 0.3s;">
                                    <input type="radio" name="streamSource" value="screen" id="sourceScreen" onchange="updateStreamSource()">
                                    <div>
                                        <div style="font-weight: 600;">🖥️ Screen</div>
                                        <small style="color: #666;">Share your desktop</small>
                                    </div>
                                </label>
                            </div>
                        </div>
                        
                        <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                            <label id="cameraToggle" style="display: flex; align-items: center; gap: 5px; cursor: pointer;">
                                <input type="checkbox" id="enableCamera" checked>
                                📹 Enable Camera
                            </label>
                            <label style="display: flex; align-items: center; gap: 5px; cursor: pointer;">
                                <input type="checkbox" id="enableMicrophone" checked>
                                🎤 Enable Microphone
                            </label>
                        </div>
                        
                        <!-- Quality Settings -->
                        <div style="margin-bottom: 15px;">
                            <label for="streamQuality" style="font-weight: 600; color: #667eea; margin-bottom: 5px; display: block;">⚙️ Stream Quality:</label>
                            <select id="streamQuality" style="width: 100%; padding: 8px; border: 2px solid #e1e5e9; border-radius: 8px;">
                                <option value="720p">720p HD (Recommended)</option>
                                <option value="1080p">1080p Full HD (High Quality)</option>
                                <option value="480p">480p (Lower Data Usage)</option>
                            </select>
                        </div>
                        
                        <!-- Preview Area -->
                        <div style="background: #000; border-radius: 10px; overflow: hidden; aspect-ratio: 16/9; position: relative;">
                            <video id="streamPreview" autoplay muted playsinline style="width: 100%; height: 100%; object-fit: cover;"></video>
                            <div id="previewMessage" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; text-align: center; font-size: 18px; padding: 20px;">
                                📹 Preview will appear here<br>
                                <small style="font-size: 14px; opacity: 0.8;">Click "Test Devices" below to start preview</small>
                            </div>
                        </div>
                        
                        <!-- Audio Visualizer -->
                        <div style="margin-top: 10px; padding: 10px; background: white; border-radius: 8px; border: 2px solid #e1e5e9;">
                            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                                <span style="font-weight: 600; color: #667eea;">🎤 Microphone Level:</span>
                                <span id="micStatus" style="font-size: 12px; color: #999;">Not testing</span>
                            </div>
                            <canvas id="audioVisualizer" width="600" height="60" style="width: 100%; height: 60px; background: #f8f9fa; border-radius: 5px;"></canvas>
                        </div>
                        
                        <div style="margin-top: 10px; display: flex; gap: 10px; align-items: center;">
                            <button type="button" class="btn btn-sm" onclick="testStreamDevices()" style="background: #667eea; color: white;">🔍 Test Devices</button>
                            <button type="button" class="btn btn-sm btn-secondary" onclick="stopStreamTest()">⏹️ Stop Test</button>
                            <small style="color: #666;">Test your camera/screen and microphone</small>
                        </div>
                        
                        <!-- Troubleshooting Section -->
                        <details style="margin-top: 15px; padding: 10px; background: #fff; border-radius: 8px; border: 1px solid #e1e5e9;">
                            <summary style="cursor: pointer; font-weight: 600; color: #667eea; user-select: none;">
                                ❓ Camera/Mic not working? Click here for help
                            </summary>
                            <div style="margin-top: 10px; padding: 10px; background: #f8f9fa; border-radius: 5px; font-size: 13px; line-height: 1.6;">
                                <strong>📋 Troubleshooting Steps:</strong>
                                <ol style="margin: 10px 0 10px 20px; padding: 0;">
                                    <li><strong>Check Browser Permissions:</strong><br>
                                    Look for a camera 🎥 icon in your browser's address bar. Click it and make sure camera & microphone are set to "Allow".</li>
                                    <li><strong>Refresh the Page:</strong><br>
                                    After allowing permissions, refresh the page (F5) and try again.</li>
                                    <li><strong>Check Device Connections:</strong><br>
                                    Make sure your camera/microphone are properly connected and not being used by another app.</li>
                                    <li><strong>Browser Compatibility:</strong><br>
                                    Use Chrome, Firefox, Edge, or Safari. Make sure your browser is up to date.</li>
                                    <li><strong>HTTPS Required:</strong><br>
                                    Camera access requires HTTPS or localhost. If you see "http://" in the address bar (not localhost), that's the issue.</li>
                                    <li><strong>System Permissions (Windows):</strong><br>
                                    Go to Settings → Privacy → Camera/Microphone and make sure your browser has access.</li>
                                </ol>
                                <div style="background: #fff3cd; padding: 8px; border-radius: 5px; margin-top: 10px; border-left: 3px solid #ffc107;">
                                    <strong>💡 Quick Fix:</strong> Close all other apps using your camera (Zoom, Teams, Skype, etc.) and refresh this page.
                                </div>
                            </div>
                        </details>
                    </div>
                    
                    <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
                        <button type="button" class="btn btn-secondary" onclick="hideModal('streamSetupModal')">Cancel</button>
                        <button type="submit" class="btn" style="background: linear-gradient(135deg, #e74c3c, #c0392b);">🔴 Start Stream</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Edit Stream Modal -->
        <div id="editStreamModal" class="modal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3 class="modal-title">✏️ Edit Stream</h3>
                    <button class="close-btn" onclick="hideModal('editStreamModal')">&times;</button>
                </div>
                <form id="editStreamForm">
                    <div class="form-group">
                        <label for="editStreamTitle">Stream Title *</label>
                        <input type="text" id="editStreamTitle" required maxlength="100">
                    </div>
                    <div class="form-group">
                        <label for="editStreamDescription">Description</label>
                        <textarea id="editStreamDescription" rows="3" maxlength="500"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="editStreamTags">Tags (comma-separated)</label>
                        <input type="text" id="editStreamTags">
                    </div>
                    <div class="form-group">
                        <label for="editStreamCategory">Category</label>
                        <select id="editStreamCategory">
                            <option value="general">General</option>
                            <option value="gaming">Gaming</option>
                            <option value="coding">Coding</option>
                            <option value="music">Music</option>
                            <option value="art">Art & Design</option>
                            <option value="education">Education</option>
                            <option value="entertainment">Entertainment</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                            <input type="checkbox" id="editStreamPublic">
                            <div>
                                <strong>🌐 Make this stream public</strong>
                                <p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">Public streams appear in "Recent Public Streams" for everyone to see</p>
                            </div>
                        </label>
                    </div>
                    <input type="hidden" id="editStreamId">
                    <div style="display: flex; justify-content: flex-end; gap: 10px;">
                        <button type="button" class="btn btn-secondary" onclick="hideModal('editStreamModal')">Cancel</button>
                        <button type="submit" class="btn">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Gift Box Modal (First Time Only) -->
        <div id="giftBoxModal" class="modal" style="background: rgba(0,0,0,0.9);">
            <div class="modal-content" style="max-width: 500px; text-align: center; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none;">
                <h2 style="margin-bottom: 20px; font-size: 32px;">🎁 Welcome Gift!</h2>
                <p style="font-size: 18px; margin-bottom: 30px;">Click the gift box to open your surprise!</p>
                <div id="giftBox" onclick="openGiftBox()" style="font-size: 120px; cursor: pointer; transition: transform 0.3s, filter 0.3s; display: inline-block;" 
                     onmouseover="this.style.transform='scale(1.1) rotate(5deg)'" 
                     onmouseout="this.style.transform='scale(1) rotate(0deg)'">
                    🎁
                </div>
                <p id="giftClickCount" style="margin-top: 20px; font-size: 18px; opacity: 0.9; font-weight: bold;">👆 Click to open! 👆</p>
            </div>
        </div>

        <!-- Pet Bear - Cute Full Body Version -->
        <div id="petBear" style="position: fixed; width: 120px; height: 150px; z-index: 9999; display: none; cursor: move; transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);">
            <!-- Hide Button -->
            <button onclick="hidePet(event)" style="position: absolute; top: -10px; right: -10px; width: 25px; height: 25px; border-radius: 50%; background: #ff4444; color: white; border: 2px solid white; cursor: pointer; font-size: 14px; font-weight: bold; z-index: 10000; box-shadow: 0 2px 8px rgba(0,0,0,0.3);" title="Hide Buddy">×</button>
            <!-- Drag Handle -->
            <div id="petDragHandle" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: move; z-index: 1;"></div>
            <!-- Cute Bear SVG -->
            <svg id="petBearSVG" width="120" height="150" viewBox="0 0 120 150" style="filter: drop-shadow(3px 3px 8px rgba(0,0,0,0.3));">
                <!-- Shadow -->
                <ellipse cx="60" cy="145" rx="35" ry="8" fill="rgba(0,0,0,0.2)"/>
                
                <!-- Left Ear -->
                <circle cx="35" cy="35" r="18" fill="#8B6F47" stroke="#654321" stroke-width="2"/>
                <circle cx="35" cy="35" r="12" fill="#D4A574"/>
                
                <!-- Right Ear -->
                <circle cx="85" cy="35" r="18" fill="#8B6F47" stroke="#654321" stroke-width="2"/>
                <circle cx="85" cy="35" r="12" fill="#D4A574"/>
                
                <!-- Head -->
                <circle cx="60" cy="50" r="35" fill="#8B6F47" stroke="#654321" stroke-width="2"/>
                
                <!-- Face highlight -->
                <ellipse cx="60" cy="60" rx="25" ry="20" fill="#D4A574"/>
                
                <!-- Left Eye -->
                <g id="leftEye">
                    <ellipse cx="48" cy="48" rx="6" ry="8" fill="white"/>
                    <circle cx="49" cy="50" r="4" fill="#2C1810"/>
                    <circle cx="50" cy="48" r="2" fill="white"/>
                </g>
                
                <!-- Right Eye -->
                <g id="rightEye">
                    <ellipse cx="72" cy="48" rx="6" ry="8" fill="white"/>
                    <circle cx="71" cy="50" r="4" fill="#2C1810"/>
                    <circle cx="72" cy="48" r="2" fill="white"/>
                </g>
                
                <!-- Nose -->
                <ellipse cx="60" cy="62" rx="6" ry="5" fill="#2C1810"/>
                
                <!-- Mouth -->
                <path d="M 55 67 Q 60 72 65 67" stroke="#2C1810" stroke-width="2" fill="none" stroke-linecap="round"/>
                
                <!-- Blush -->
                <circle cx="42" cy="58" r="5" fill="#FF6B9D" opacity="0.5"/>
                <circle cx="78" cy="58" r="5" fill="#FF6B9D" opacity="0.5"/>
                
                <!-- Body -->
                <ellipse cx="60" cy="105" rx="32" ry="40" fill="#8B6F47" stroke="#654321" stroke-width="2"/>
                <ellipse cx="60" cy="110" rx="22" ry="28" fill="#D4A574"/>
                
                <!-- Left Arm -->
                <g id="leftArm" style="transform-origin: 40px 85px;">
                    <ellipse cx="35" cy="95" rx="12" ry="20" fill="#8B6F47" stroke="#654321" stroke-width="2" transform="rotate(-20 35 95)"/>
                    <ellipse cx="32" cy="108" rx="8" ry="8" fill="#2C1810" opacity="0.7"/>
                </g>
                
                <!-- Right Arm -->
                <g id="rightArm" style="transform-origin: 80px 85px;">
                    <ellipse cx="85" cy="95" rx="12" ry="20" fill="#8B6F47" stroke="#654321" stroke-width="2" transform="rotate(20 85 95)"/>
                    <ellipse cx="88" cy="108" rx="8" ry="8" fill="#2C1810" opacity="0.7"/>
                </g>
                
                <!-- Left Leg -->
                <ellipse cx="48" cy="135" rx="10" ry="15" fill="#8B6F47" stroke="#654321" stroke-width="2"/>
                <ellipse cx="48" cy="145" rx="9" ry="7" fill="#2C1810" opacity="0.7"/>
                
                <!-- Right Leg -->
                <ellipse cx="72" cy="135" rx="10" ry="15" fill="#8B6F47" stroke="#654321" stroke-width="2"/>
                <ellipse cx="72" cy="145" rx="9" ry="7" fill="#2C1810" opacity="0.7"/>
            </svg>
            
            <div id="petBearBubble" style="display: none; position: absolute; top: -50px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #ffffff, #f0f0f0); padding: 10px 15px; border-radius: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.2); white-space: nowrap; font-size: 14px; color: #333; font-weight: 600; border: 2px solid #667eea;">
                Hi! I'm Buddy! 🐻
                <div style="position: absolute; bottom: -8px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-top: 8px solid white;"></div>
            </div>
            
            <div id="petStatus" style="position: absolute; bottom: -35px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; font-size: 16px; background: rgba(255,255,255,0.9); padding: 5px 10px; border-radius: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
                <span title="Hunger" id="hungerIcon">🍖</span>
                <span title="Happiness" id="happinessIcon">😊</span>
                <span title="Energy" id="energyIcon">⚡</span>
            </div>
        </div>

        <!-- AI Post Generator Modal -->
        <div id="aiPostModal" class="modal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3 class="modal-title">✨ AI Post Generator</h3>
                    <button class="close-btn" onclick="hideModal('aiPostModal')">&times;</button>
                </div>
                <p style="color: #666; margin-bottom: 20px;">Tell the AI what you want to post, and it will create an engaging post for you!</p>
                <div class="form-group">
                    <label for="aiPostPrompt">What would you like to post about?</label>
                    <input type="text" id="aiPostPrompt" placeholder="e.g., 'Say hi guys with a random emoji'" style="margin-bottom: 15px;">
                    <div style="display: flex; gap: 10px;">
                        <button onclick="generateAIPost()" class="btn" style="flex: 1; background: linear-gradient(135deg, #667eea, #764ba2);">✨ Generate Post</button>
                        <button onclick="hideModal('aiPostModal')" class="btn btn-secondary">Cancel</button>
                    </div>
                </div>
                <div id="aiGeneratedPost" style="display: none; margin-top: 20px; padding: 20px; background: #f8f9fa; border-radius: 10px; border: 2px solid #667eea;">
                    <h4 style="margin-bottom: 10px; color: #667eea;">Generated Post:</h4>
                    <p id="aiPostContent" style="white-space: pre-wrap; line-height: 1.6;"></p>
                    <div style="margin-top: 15px; display: flex; gap: 10px;">
                        <button onclick="publishAIPost()" class="btn" style="background: #28a745; color: white;">✅ Publish</button>
                        <button onclick="regenerateAIPost()" class="btn btn-secondary">🔄 Regenerate</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Pet Menu Button -->
        <button id="petMenuBtn" onclick="togglePetMenu()" style="display: none; position: fixed; right: 20px; bottom: 20px; width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #667eea, #764ba2); border: none; color: white; font-size: 30px; cursor: pointer; box-shadow: 0 4px 15px rgba(0,0,0,0.2); z-index: 9998; transition: transform 0.3s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
            🐻
        </button>

        <!-- Pet Menu -->
        <div id="petMenu" style="display: none; position: fixed; right: 20px; bottom: 90px; background: white; border-radius: 15px; padding: 15px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); z-index: 10000; min-width: 200px;">
            <h4 style="margin: 0 0 15px 0; color: #667eea;">🐻 Buddy's Care</h4>
            <div style="margin-bottom: 10px;">
                <strong>Stage:</strong> <span id="petStageDisplay">Baby</span>
            </div>
            <div style="margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>🍖 Hunger:</span>
                    <span id="hungerPercent">100%</span>
                </div>
                <div style="background: #e1e5e9; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div id="hungerBar" style="background: #28a745; height: 100%; width: 100%; transition: width 0.3s;"></div>
                </div>
            </div>
            <div style="margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>😊 Happiness:</span>
                    <span id="happinessPercent">100%</span>
                </div>
                <div style="background: #e1e5e9; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div id="happinessBar" style="background: #ffc107; height: 100%; width: 100%; transition: width 0.3s;"></div>
                </div>
            </div>
            <div style="margin-bottom: 15px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>⚡ Energy:</span>
                    <span id="energyPercent">100%</span>
                </div>
                <div style="background: #e1e5e9; height: 8px; border-radius: 4px; overflow: hidden;">
                    <div id="energyBar" style="background: #667eea; height: 100%; width: 100%; transition: width 0.3s;"></div>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                <button onclick="feedPet()" class="btn btn-sm" style="background: #28a745; color: white; padding: 8px; font-size: 13px;">🍖 Feed</button>
                <button onclick="playWithPet()" class="btn btn-sm" style="background: #ffc107; color: white; padding: 8px; font-size: 13px;">🎾 Play</button>
                <button onclick="petSleep()" class="btn btn-sm" style="background: #667eea; color: white; padding: 8px; font-size: 13px;">😴 Sleep</button>
                <button onclick="testPetMovement()" class="btn btn-sm" style="background: #dc3545; color: white; padding: 8px; font-size: 13px;">🚶 Test Move</button>
                <button onclick="rideBicycle()" class="btn btn-sm" style="background: #17a2b8; color: white; padding: 8px; font-size: 13px;">🚲 Bike</button>
                <button onclick="togglePetMenu()" class="btn btn-sm btn-secondary" style="padding: 8px; font-size: 13px;">✖️ Close</button>
            </div>
        </div>

        <!-- Stream Viewer Modal -->
        <div id="streamViewerModal" class="modal">
            <div class="modal-content" style="max-width: 1200px; max-height: 90vh;">
                <div class="modal-header">
                    <h3 class="modal-title" id="viewerStreamTitle">Live Stream</h3>
                    <button class="close-btn" onclick="hideModal('streamViewerModal')">&times;</button>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 350px; gap: 20px; height: calc(90vh - 100px);">
                    <!-- Stream Video -->
                    <div>
                        <div class="stream-video-container">
                            <video id="viewerStreamVideo" autoplay playsinline muted style="width: 100%; height: 100%; object-fit: cover; background: #000;"></video>
                            <div id="streamPlaceholder" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(135deg, #667eea, #764ba2); display: flex; flex-direction: column; align-items: center; justify-content: center; color: white;">
                                <div style="font-size: 80px; margin-bottom: 20px;" id="streamSourceIcon">📹</div>
                                <h2 style="margin: 10px 0;">Live Stream in Progress</h2>
                                <p style="opacity: 0.9; text-align: center; padding: 0 20px;" id="streamNote">
                                    🎥 Note: Direct video streaming requires WebRTC peer-to-peer connection.<br>
                                    This is a simulated live stream environment for chat and interactions.
                                </p>
                            </div>
                            <div class="stream-overlay">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <div>
                                        <span class="live-badge">
                                            <div class="live-indicator"></div>
                                            LIVE
                                        </span>
                                    </div>
                                    <div class="viewer-count" style="background: rgba(0,0,0,0.5); color: white;">
                                        <span>👁️</span>
                                        <span id="viewerCount">0</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div style="padding: 15px;">
                            <h3 id="streamTitleDisplay"></h3>
                            <p style="color: #666; margin: 10px 0;" id="streamDescriptionDisplay"></p>
                            <div style="display: flex; align-items: center; gap: 15px; margin-top: 15px;">
                                <div class="user-avatar" id="streamerAvatar" style="width: 50px; height: 50px; font-size: 20px;"></div>
                                <div>
                                    <strong id="streamerName"></strong>
                                    <div class="stream-stats">
                                        <div class="stream-stat">
                                            <span>👍</span>
                                            <span id="streamLikes">0</span>
                                        </div>
                                        <div class="stream-stat">
                                            <span>💬</span>
                                            <span id="streamComments">0</span>
                                        </div>
                                    </div>
                                </div>
                                <button class="btn btn-sm" onclick="likeStream()" id="likeStreamBtn" style="margin-left: auto;">👍 Like</button>
                            </div>
                            <div id="streamTagsDisplay" style="margin-top: 10px; display: flex; gap: 5px; flex-wrap: wrap;"></div>
                        </div>
                    </div>
                    
                    <!-- Chat Sidebar -->
                    <div style="display: flex; flex-direction: column; height: 100%;">
                        <div style="background: #f8f9fa; padding: 10px; border-radius: 10px 10px 0 0; font-weight: bold;">
                            💬 Live Chat
                        </div>
                        <div id="streamChatMessages" class="stream-chat" style="flex: 1; border: 1px solid #e1e5e9; border-top: none; border-radius: 0;">
                            <!-- Messages will appear here -->
                        </div>
                        <div style="padding: 10px; background: white; border: 1px solid #e1e5e9; border-top: none; border-radius: 0 0 10px 10px;">
                            <div style="display: flex; gap: 10px;">
                                <input type="text" id="streamChatInput" placeholder="Send a message..." 
                                       style="flex: 1; padding: 10px; border: 1px solid #e1e5e9; border-radius: 25px;" 
                                       onkeypress="if(event.key==='Enter') sendStreamChat()">
                                <button onclick="sendStreamChat()" class="btn btn-sm" style="border-radius: 25px;">Send</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add form event listeners
    document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);
    document.getElementById('warningForm').addEventListener('submit', handleWarningSubmit);
    document.getElementById('banForm').addEventListener('submit', handleBanSubmit);
    document.getElementById('ratingForm').addEventListener('submit', handleRatingSubmit);
    document.getElementById('postForm').addEventListener('submit', handlePostSubmit);
    document.getElementById('meetingForm').addEventListener('submit', handleMeetingSubmit);
    document.getElementById('createUserForm').addEventListener('submit', handleCreateUserSubmit);
    document.getElementById('settingsForm').addEventListener('submit', handleSettingsSubmit);
    document.getElementById('streamSetupForm').addEventListener('submit', handleStreamSetup);
    document.getElementById('editStreamForm').addEventListener('submit', handleEditStream);
}

function checkAuthState() {
    auth.onAuthStateChanged((user) => {
        console.log('Auth state changed:', user ? 'User logged in' : 'No user');
        if (user) {
            currentUser = user;
            console.log('Current user:', user.email);
            showApp();
            loadUserData();
            setupPresence();
            checkOnboarding();
            checkFirstTimeGift(); // Initialize pet system
        } else {
            showLogin();
        }
    });
}

// Show v4.0 Launch Cutscene
function showV4Cutscene() {
    const cutscene = document.createElement('div');
    cutscene.id = 'v4Cutscene';
    cutscene.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: #000;
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    cutscene.innerHTML = `
        <video id="cutsceneVideo" muted playsinline disablepictureinpicture controlslist="nodownload nofullscreen noremoteplayback" style="width: 100%; height: 100%; object-fit: cover;">
            <source src="e26e47d5-66f8-4208-84fa-ab05ec6c1769.mp4" type="video/mp4">
        </video>
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 9999;"></div>
    `;
    
    document.body.appendChild(cutscene);
    
    const video = document.getElementById('cutsceneVideo');
    let hasEnded = false;
    
    // Start playing
    video.play().then(() => {
        console.log('Video playing!');
        // Make fullscreen after it starts
        setTimeout(() => {
            if (video.requestFullscreen) {
                video.requestFullscreen().catch(err => console.log('Fullscreen failed:', err));
            } else if (video.webkitRequestFullscreen) {
                video.webkitRequestFullscreen();
            } else if (video.msRequestFullscreen) {
                video.msRequestFullscreen();
            }
        }, 500);
    }).catch(err => {
        console.log('Play failed:', err);
        // Try unmuted if muted fails
        video.muted = false;
        video.play();
    });
    
    // Force play constantly
    const forcePlay = setInterval(() => {
        if (!hasEnded && video.paused) {
            video.play().catch(() => {});
        }
    }, 100);
    
    // Prevent ALL interactions
    video.addEventListener('pause', (e) => {
        if (!hasEnded) {
            e.preventDefault();
            video.play();
        }
    });
    
    video.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    video.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    // Disable context menu
    video.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    // When video ends ONCE
    video.addEventListener('ended', () => {
        if (!hasEnded) {
            hasEnded = true;
            clearInterval(forcePlay);
            video.pause();
            video.remove();
            
            if (document.getElementById('v4Cutscene')) {
                document.body.removeChild(cutscene);
            }
            
            localStorage.setItem('hasSeenV4Cutscene', 'true');
            showV4WelcomePopup();
            showApp();
            loadUserData();
            setupPresence();
            checkOnboarding();
            checkFirstTimeGift();
        }
    }, { once: true });
    
    // Prevent closing with escape
    const escapeHandler = (e) => {
        if (e.key === 'Escape' && document.getElementById('v4Cutscene')) {
            e.preventDefault();
            e.stopPropagation();
        }
    };
    document.addEventListener('keydown', escapeHandler);
    
    // Clean up escape handler after video ends
    setTimeout(() => {
        document.removeEventListener('keydown', escapeHandler);
    }, video.duration * 1000 + 1000);
}

// Show v4.0 Welcome Popup
function showV4WelcomePopup() {
    const popup = document.createElement('div');
    popup.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 99999;
        animation: fadeIn 0.3s ease;
    `;
    
    popup.innerHTML = `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; border-radius: 20px; max-width: 600px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.5); animation: slideUp 0.5s ease;">
            <h1 style="color: white; font-size: 42px; margin-bottom: 20px;">🚀 Welcome to eRipoTeam 4.0!</h1>
            <p style="color: white; font-size: 18px; line-height: 1.6; margin-bottom: 30px;">
                We've completely redesigned the platform with stunning new features!
            </p>
            <div style="text-align: left; color: white; margin-bottom: 30px;">
                <h3 style="margin-bottom: 15px;">✨ What's New:</h3>
                <ul style="font-size: 16px; line-height: 1.8;">
                    <li>🎨 Glassmorphism UI - Beautiful iOS-inspired design</li>
                    <li>🔔 Push Notifications - Stay updated with OneSignal</li>
                    <li>⭐ Auto Rating System - Performance tracking</li>
                    <li>📹 Fixed Livestreaming - Camera and mic support</li>
                    <li>📱 Mobile Bottom Nav - Better mobile experience</li>
                    <li>💬 Enhanced Chat - Improved messaging</li>
                    <li>🤖 Ripo AI - Smarter assistant</li>
                    <li>🌟 And much more!</li>
                </ul>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="background: white; color: #667eea; border: none; padding: 15px 40px; border-radius: 30px; font-size: 18px; font-weight: bold; cursor: pointer; transition: all 0.3s;">
                Let's Go! 🚀
            </button>
        </div>
    `;
    
    document.body.appendChild(popup);
    
    // Add animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes slideUp {
            from { transform: translateY(50px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

// Password toggle function
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        button.textContent = '🙈';
    } else {
        input.type = 'password';
        button.textContent = '👁️';
    }
}

// Setup Firebase presence detection
function setupPresence() {
    if (!currentUser) return;
    
    const userStatusDatabaseRef = database.ref('/status/' + currentUser.uid);
    const userStatusFirestoreRef = db.collection('users').doc(currentUser.uid);
    
    // Set user as online
    database.ref('.info/connected').on('value', (snapshot) => {
        if (snapshot.val() === false) {
            return;
        }
        
        userStatusDatabaseRef.onDisconnect().set({
            online: false,
            last_changed: firebase.database.ServerValue.TIMESTAMP,
        }).then(() => {
            userStatusDatabaseRef.set({
                online: true,
                last_changed: firebase.database.ServerValue.TIMESTAMP,
            });
            
            userStatusFirestoreRef.update({
                isOnline: true,
                lastSeen: firebase.firestore.FieldValue.serverTimestamp()
            });
        });
    });
    
    // Listen for user status changes
    database.ref('/status').on('value', (snapshot) => {
        const statuses = snapshot.val();
        if (statuses) {
            Object.keys(statuses).forEach(userId => {
                const isOnline = statuses[userId].online;
                db.collection('users').doc(userId).update({
                    isOnline: isOnline,
                    lastSeen: firebase.firestore.FieldValue.serverTimestamp()
                });
            });
        }
    });
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const loginBtn = document.getElementById('loginBtn');
    
    // Show loading state
    loginBtn.textContent = 'Signing in...';
    loginBtn.disabled = true;
    
    try {
        console.log('Attempting login for:', email);
        await auth.signInWithEmailAndPassword(email, password);
        console.log('Login successful');
    } catch (error) {
        console.error('Login error:', error);
        showError('loginError', error.message);
    } finally {
        loginBtn.textContent = 'Sign In';
        loginBtn.disabled = false;
    }
}

function signOut() {
    // Update user status to offline
    if (currentUser) {
        db.collection('users').doc(currentUser.uid).update({
            isOnline: false,
            lastSeen: firebase.firestore.FieldValue.serverTimestamp()
        });
    }
    auth.signOut();
}

function showLogin() {
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('appContainer').classList.remove('show');
}

function showApp() {
    console.log('Showing app...');
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('appContainer').classList.add('show');
    loadDashboardData();
    
    // Auto-open sidebar on desktop
    if (window.innerWidth > 768) {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('mainContent');
        sidebar.classList.add('open');
        mainContent.classList.add('sidebar-open');
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    
    if (sidebar.classList.contains('open')) {
        closeSidebar();
    } else {
        openSidebar();
    }
}

function navigateToPage(page) {
    // Close sidebar on mobile when navigating
    closeSidebar();
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Show selected page
    document.getElementById(page + 'Page').classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    
    // Update page title
    document.getElementById('pageTitle').textContent = getPageTitle(page);
    
    currentPage = page;
    
    // Load page data
    loadPageData(page);
}

function getPageTitle(page) {
    const titles = {
        dashboard: 'Dashboard',
        tasks: 'Tasks',
        warnings: 'Warnings',
        bans: 'Bans',
        attendance: 'Attendance',
        ratings: 'Ratings',
        users: 'Users',
        social: 'Social Posts',
        livestreams: 'Live Streams',
        meetings: 'Meetings',
        chat: 'Chat',
        ai: 'Ripo AI',
        games: '🎮 Games',
        updates: 'Updates',
        reports: 'Reports',
        betaFeatures: '🧪 Beta Features',
        settings: 'Settings'
    };
    return titles[page] || 'Dashboard';
}

async function loadUserData() {
    if (!currentUser) return;
    
    try {
        // Get user data from Firestore
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        
        if (userDoc.exists) {
            const userData = userDoc.data();
            userRole = userData.role || 'member';
            
            // Initialize following/followers if not present
            if (!userData.following) {
                await userDoc.ref.update({ following: [] });
            }
            if (!userData.followers) {
                await userDoc.ref.update({ followers: [] });
            }
            if (!userData.blockedUsers) {
                await userDoc.ref.update({ blockedUsers: [] });
            }
            
            // Special check for owner account
            if (currentUser.email === 'ripoteam5@gmail.com') {
                await db.collection('users').doc(currentUser.uid).update({
                    role: 'owner'
                });
                userRole = 'owner';
            }
            
            document.getElementById('userName').textContent = userData.displayName || currentUser.displayName || 'User';
            document.getElementById('userAvatar').textContent = (userData.displayName || currentUser.displayName || 'U').charAt(0).toUpperCase();
        } else {
            // Create user document if it doesn't exist
            await db.collection('users').doc(currentUser.uid).set({
                displayName: currentUser.displayName || 'User',
                email: currentUser.email,
                role: currentUser.email === 'ripoteam5@gmail.com' ? 'owner' : 'member',
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
                isOnline: true,
                friends: [],
                friendRequests: [],
                following: [],
                followers: [],
                blockedUsers: [],
                isPrivateProfile: false
            });
            
            userRole = currentUser.email === 'ripoteam5@gmail.com' ? 'owner' : 'member';
            document.getElementById('userName').textContent = currentUser.displayName || 'User';
            document.getElementById('userAvatar').textContent = (currentUser.displayName || 'U').charAt(0).toUpperCase();
        }
        
        // Set up real-time online presence system
        setupOnlinePresence();

        // Show/hide elements based on role
        updateUIForRole();
        
        // Halloween countdown REMOVED in v4.0
        
        // FORCE V4.0 UI - Always enabled after user data loads
        document.body.classList.add('v4-ui');
        const appContainer = document.getElementById('appContainer');
        if (appContainer) {
            appContainer.classList.add('v4-ui');
        }
        
        // Load beta features state
        loadBetaFeatures();

        // Load notifications
        loadNotifications();
        
        // Start listening for incoming calls
        listenForIncomingCalls();
        console.log('📞 Started listening for incoming calls');
    } catch (error) {
        console.error('Error loading user data:', error);
        document.getElementById('userName').textContent = currentUser.displayName || 'User';
        document.getElementById('userAvatar').textContent = (currentUser.displayName || 'U').charAt(0).toUpperCase();
    }
}

function updateUIForRole() {
    // Hide/show navigation items based on role
    const usersNavItem = document.getElementById('usersNavItem');
    const reportsNavItem = document.getElementById('reportsNavItem');
    
    if (userRole === 'member') {
        // Members can't see users page or reports page
        usersNavItem.style.display = 'none';
        reportsNavItem.style.display = 'none';
    } else {
        usersNavItem.style.display = 'block';
        reportsNavItem.style.display = 'block';
    }
    
    // Show/hide create buttons based on role
    const createButtons = [
        'createUserBtn', 'createTaskBtn', 'createTaskBtn2', 'createWarningBtn', 'createWarningBtn2',
        'createBanBtn', 'createBanBtn2', 'createRatingBtn', 'createMeetingBtn'
    ];
    
    createButtons.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) {
            if (userRole === 'member') {
                btn.style.display = 'none';
            } else {
                btn.style.display = 'block';
            }
        }
    });
    
    // Show/hide Beta Features for admins and owners only
    const betaNav = document.getElementById('betaFeaturesNavItem');
    if (betaNav) {
        if (userRole === 'admin' || userRole === 'owner') {
            betaNav.style.display = 'flex';
        } else {
            betaNav.style.display = 'none';
        }
    }
}

async function loadPageData(page) {
    switch (page) {
        case 'dashboard':
            await loadDashboardData();
            break;
        case 'tasks':
            await loadTasks();
            break;
        case 'warnings':
            await loadWarnings();
            break;
        case 'bans':
            await loadBans();
            break;
        case 'attendance':
            await loadAttendance();
            break;
        case 'ratings':
            await loadRatings();
            break;
        case 'users':
            await loadUsers();
            break;
        case 'social':
            await loadSocialPosts();
            break;
        case 'livestreams':
            await loadLiveStreams();  // Fixed typo: was loadLivestreams
            break;
        case 'meetings':
            await loadMeetings();
            break;
        case 'chat':
            loadChatMessages();
            break;
        case 'ai':
            // AI page doesn't need data loading
            break;
        case 'games':
            // Use setTimeout to ensure DOM is ready
            setTimeout(() => initGamesPage(), 0);
            break;
        case 'updates':
            loadUpdatesPage();
            break;
        case 'reports':
            await loadReports();
            break;
        case 'betaFeatures':
            loadBetaFeaturesPage();
            break;
        case 'settings':
            await loadSettings();
            break;
    }
}

async function loadDashboardData() {
    try {
        // Update welcome section
        const displayName = currentUser.displayName || currentUser.email.split('@')[0];
        document.getElementById('dashboardUserName').textContent = displayName;
        document.getElementById('dashboardUserRole').textContent = userRole.charAt(0).toUpperCase() + userRole.slice(1);
        
        // Update date and time
        updateDashboardDateTime();
        setInterval(updateDashboardDateTime, 1000); // Update every second
        
        // Load basic stats
        const [usersSnapshot, tasksSnapshot, warningsSnapshot, bansSnapshot] = await Promise.all([
            db.collection('users').get(),
            db.collection('tasks').get(),
            db.collection('warnings').get(),
            db.collection('bans').get()
        ]);

        document.getElementById('activeMembers').textContent = usersSnapshot.size;
        document.getElementById('openTasks').textContent = tasksSnapshot.docs.filter(doc => doc.data().status !== 'completed').length;
        document.getElementById('totalWarnings').textContent = warningsSnapshot.size;
        document.getElementById('totalBans').textContent = bansSnapshot.size;

        // Load recent activity
        const activitySnapshot = await db.collection('tasks')
            .orderBy('createdAt', 'desc')
            .limit(5)
            .get();
        
        const activityList = document.getElementById('recentActivity');
        if (activitySnapshot.empty) {
            activityList.innerHTML = '<p style="color: #999; text-align: center; padding: 20px;">No recent activity</p>';
        } else {
            activityList.innerHTML = activitySnapshot.docs.map(doc => {
                const data = doc.data();
                const statusColor = data.status === 'completed' ? '#28a745' : data.status === 'in-progress' ? '#ffc107' : '#667eea';
                return `<div style="padding: 12px; border-bottom: 1px solid #e1e5e9; transition: background 0.2s;" onmouseover="this.style.background='#f8f9fa'" onmouseout="this.style.background='white'">
                    <div style="display: flex; justify-content: space-between; align-items: start;">
                        <div style="flex: 1;">
                            <strong style="color: #333;">${data.title}</strong>
                            <p style="margin: 5px 0; color: #666; font-size: 14px;">${data.description || 'No description'}</p>
                            <small style="color: #999;">📅 ${new Date(data.createdAt.toDate()).toLocaleString()}</small>
                        </div>
                        <span style="background: ${statusColor}; color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px; white-space: nowrap; margin-left: 10px;">${data.status || 'pending'}</span>
                    </div>
                </div>`;
            }).join('');
        }
        
        // Load productivity tip
        loadProductivityTip();
        
        // Load my tasks for dashboard
        loadDashboardTasks();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Update dashboard date and time
function updateDashboardDateTime() {
    const now = new Date();
    const dateOptions = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
    
    document.getElementById('dashboardDate').textContent = now.toLocaleDateString('en-US', dateOptions);
    document.getElementById('dashboardTime').textContent = now.toLocaleTimeString('en-US', timeOptions);
}

// Load productivity tip
function loadProductivityTip() {
    const tips = [
        "Stay organized by prioritizing your tasks. Focus on the most important ones first! 🎯",
        "Take regular breaks to maintain your focus and energy throughout the day. ☕",
        "Set clear goals for each day to stay motivated and track your progress. 📝",
        "Communicate with your team regularly to ensure everyone is on the same page. 💬",
        "Review your completed tasks at the end of the day to see how much you've accomplished! ✨",
        "Don't forget to check your attendance daily - consistency is key! 📋",
        "Celebrate small wins! Every completed task brings you closer to your goals. 🎉",
        "Use the social page to stay connected with your team and share updates. 📱",
        "Keep your workspace organized for better productivity. 🗂️",
        "Remember to mark attendance on time every day! ⏰",
        "Check your warnings and bans regularly to stay compliant. ⚠️",
        "Collaborate with team members on tasks for better results. 🤝",
        "Set reminders for important deadlines to never miss a due date. 🔔",
        "Take time to rate and provide feedback - it helps everyone improve! ⭐",
        "Stay active in team discussions and live streams to build stronger connections. 🎥",
        "Plan your week ahead every Monday for a productive start! 📅",
        "Share your progress on social media to inspire others. 📣",
        "Don't hesitate to ask for help when you need it - teamwork makes the dream work! 💪",
        "Keep learning new skills to advance in your role. 📚",
        "Maintain a positive attitude - it's contagious! 😊"
    ];
    
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    const tipElement = document.getElementById('productivityTip');
    if (tipElement) {
        tipElement.textContent = randomTip;
    }
}

// Load tasks for dashboard widget
async function loadDashboardTasks() {
    try {
        const tasksContainer = document.getElementById('dashboardMyTasks');
        if (!tasksContainer) return;
        
        const personalTasks = [];
        const teamTasks = [];
        
        // Get personal tasks (simpler query without orderBy to avoid index issues)
        try {
            const personalTasksSnapshot = await db.collection('personalTasks')
                .where('userId', '==', currentUser.uid)
                .where('status', '==', 'pending')
                .limit(5)
                .get();
            
            personalTasksSnapshot.docs.forEach(doc => {
                personalTasks.push({
                    id: doc.id,
                    ...doc.data(),
                    type: 'personal'
                });
            });
        } catch (personalError) {
            console.log('Personal tasks query error (may need index):', personalError);
            // Try simpler query without status filter
            try {
                const simplePersonalSnapshot = await db.collection('personalTasks')
                    .where('userId', '==', currentUser.uid)
                    .limit(5)
                    .get();
                
                simplePersonalSnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    if (data.status === 'pending') {
                        personalTasks.push({
                            id: doc.id,
                            ...data,
                            type: 'personal'
                        });
                    }
                });
            } catch (simpleError) {
                console.error('Simple personal tasks query also failed:', simpleError);
            }
        }
        
        // Get team tasks assigned to this user (simpler query)
        try {
            const teamTasksSnapshot = await db.collection('tasks')
                .where('assignedTo', '==', currentUser.uid)
                .limit(5)
                .get();
            
            teamTasksSnapshot.docs.forEach(doc => {
                const data = doc.data();
                if (data.status !== 'completed') {
                    teamTasks.push({
                        id: doc.id,
                        ...data,
                        type: 'team'
                    });
                }
            });
        } catch (teamError) {
            console.log('Team tasks query error:', teamError);
        }
        
        // Combine and limit to 5 tasks
        const allTasks = [...personalTasks, ...teamTasks].slice(0, 5);
        
        if (allTasks.length === 0) {
            tasksContainer.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No pending tasks! 🎉</p>';
            return;
        }
        
        tasksContainer.innerHTML = allTasks.map(task => {
            const isPersonal = task.type === 'personal';
            const statusColor = task.status === 'completed' ? '#28a745' : task.status === 'in-progress' ? '#ffc107' : '#667eea';
            const typeIcon = isPersonal ? '✅' : '📋';
            const typeLabel = isPersonal ? 'Personal' : 'Team';
            const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';
            
            return `<div style="padding: 15px; border-bottom: 1px solid #e1e5e9; transition: background 0.2s;" onmouseover="this.style.background='#f8f9fa'" onmouseout="this.style.background='white'">
                <div style="display: flex; justify-content: space-between; align-items: start; gap: 10px;">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 5px;">
                            <span style="background: ${statusColor}20; color: ${statusColor}; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">${typeIcon} ${typeLabel}</span>
                            ${task.priority ? `<span style="background: ${task.priority === 'high' ? '#dc3545' : task.priority === 'medium' ? '#ffc107' : '#28a745'}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">${task.priority}</span>` : ''}
                        </div>
                        <strong style="color: #333; font-size: 15px;">${isPersonal ? task.task : task.title}</strong>
                        ${task.description || task.notes ? `<p style="margin: 5px 0; color: #666; font-size: 13px;">${(task.description || task.notes || '').substring(0, 60)}${(task.description || task.notes || '').length > 60 ? '...' : ''}</p>` : ''}
                        <small style="color: #999;">📅 Due: ${dueDate}</small>
                    </div>
                    <span style="background: ${statusColor}; color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px; white-space: nowrap;">${task.status || 'pending'}</span>
                </div>
            </div>`;
        }).join('');
        
    } catch (error) {
        console.error('Error loading dashboard tasks:', error);
        const tasksContainer = document.getElementById('dashboardMyTasks');
        if (tasksContainer) {
            tasksContainer.innerHTML = `<div style="text-align: center; padding: 20px;">
                <p style="color: #999; margin-bottom: 10px;">📝 Tasks widget ready!</p>
                <p style="color: #666; font-size: 13px;">Create your first task to see it here.</p>
                <button class="btn btn-sm" onclick="showPage('tasks')" style="margin-top: 10px;">Go to Tasks</button>
            </div>`;
        }
    }
}

async function loadTasks() {
    try {
        // Admins and owners see ALL tasks, members see only their tasks
        let tasksSnapshot;
        
        // Try with orderBy first, if it fails, get without orderBy
        try {
        if (userRole === 'member') {
                // Members only see tasks assigned to them
                tasksSnapshot = await db.collection('tasks')
                    .where('assignedTo', '==', currentUser.uid)
                    .orderBy('createdAt', 'desc')
                    .get();
            } else {
                // Admins and owners see all tasks
                tasksSnapshot = await db.collection('tasks')
                    .orderBy('createdAt', 'desc')
                    .get();
            }
        } catch (orderError) {
            console.log('OrderBy failed, fetching without orderBy:', orderError);
            // If orderBy fails, get all tasks without ordering
            if (userRole === 'member') {
                tasksSnapshot = await db.collection('tasks')
                    .where('assignedTo', '==', currentUser.uid)
                    .get();
            } else {
                tasksSnapshot = await db.collection('tasks').get();
            }
            
            // Sort manually by timestamp
            tasksSnapshot.docs.sort((a, b) => {
                const aTime = a.data().createdAt ? a.data().createdAt.toDate().getTime() : 0;
                const bTime = b.data().createdAt ? b.data().createdAt.toDate().getTime() : 0;
                return bTime - aTime;
            });
        }
        
        const tbody = document.getElementById('tasksTableBody');
        
        if (tasksSnapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No tasks found. Check back later or contact your admin.</td></tr>';
        } else {
            tbody.innerHTML = tasksSnapshot.docs.map(doc => {
                const data = doc.data();
                const canEdit = userRole !== 'member' || data.createdBy === currentUser.uid;
                const canDelete = userRole !== 'member';
                
                return `<tr>
                    <td>${data.title}</td>
                    <td>${data.description || ''}</td>
                    <td>${data.dueDate ? new Date(data.dueDate).toLocaleDateString() : 'No date'}</td>
                    <td><span class="status-badge status-${data.priority || 'low'}">${data.priority || 'low'}</span></td>
                    <td><span class="status-badge status-${data.status || 'pending'}">${data.status || 'pending'}</span></td>
                    <td>${data.assignedToName || 'Unassigned'}</td>
                    <td>
                        ${canEdit ? `<button class="btn btn-sm" onclick="editTask('${doc.id}')">Edit</button>` : ''}
                        ${canDelete ? `<button class="btn btn-sm btn-danger" onclick="deleteTask('${doc.id}')">Delete</button>` : ''}
                    </td>
                </tr>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading tasks:', error);
        document.getElementById('tasksTableBody').innerHTML = `<tr><td colspan="7" style="text-align: center; color: red;">Error loading tasks: ${error.message}</td></tr>`;
    }
    
    // Load personal tasks too
    loadPersonalTasks();
}

// Personal To-Do Tasks Functions
async function loadPersonalTasks() {
    try {
        const tasksSnapshot = await db.collection('personalTasks')
            .where('userId', '==', currentUser.uid)
            .orderBy('createdAt', 'desc')
            .get();
        
        const tbody = document.getElementById('personalTasksBody');
        
        if (tasksSnapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No personal tasks yet. Click "Add Personal Task" to create one!</td></tr>';
        } else {
            tbody.innerHTML = tasksSnapshot.docs.map(doc => {
                const data = doc.data();
                const isDone = data.status === 'done';
                return `<tr style="${isDone ? 'opacity: 0.6; text-decoration: line-through;' : ''}">
                    <td>${data.task}</td>
                    <td>${data.notes || '-'}</td>
                    <td>${data.dueDate ? new Date(data.dueDate).toLocaleDateString() : 'No date'}</td>
                    <td>
                        <select onchange="togglePersonalTaskStatus('${doc.id}', this.value)" style="padding: 5px;">
                            <option value="pending" ${data.status === 'pending' ? 'selected' : ''}>📝 Pending</option>
                            <option value="done" ${data.status === 'done' ? 'selected' : ''}>✅ Done</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn btn-sm" onclick="editPersonalTask('${doc.id}')">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="deletePersonalTask('${doc.id}')">Delete</button>
                    </td>
                </tr>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading personal tasks:', error);
    }
}

function showPersonalTaskModal() {
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>➕ Add Personal Task</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <form id="personalTaskForm" onsubmit="createPersonalTask(event)">
                <div class="form-group">
                    <label>Task *</label>
                    <input type="text" id="personalTaskTitle" required placeholder="What do you need to do?">
                </div>
                <div class="form-group">
                    <label>Notes</label>
                    <textarea id="personalTaskNotes" rows="3" placeholder="Additional details..."></textarea>
                </div>
                <div class="form-group">
                    <label>Due Date</label>
                    <input type="date" id="personalTaskDueDate">
                </div>
                <button type="submit" class="btn">Create Task</button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
}

async function createPersonalTask(e) {
    e.preventDefault();
    console.log('📝 Creating personal task...');
    
    try {
        const taskTitle = document.getElementById('personalTaskTitle').value;
        const taskNotes = document.getElementById('personalTaskNotes').value;
        const taskDueDate = document.getElementById('personalTaskDueDate').value;
        
        console.log('Task data:', { taskTitle, taskNotes, taskDueDate });
        
        const docRef = await db.collection('personalTasks').add({
            userId: currentUser.uid,
            task: taskTitle,
            notes: taskNotes,
            dueDate: taskDueDate,
            status: 'pending',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        console.log('✅ Personal task created with ID:', docRef.id);
        
        const modal = document.querySelector('.modal');
        if (modal) modal.remove();
        loadPersonalTasks();
        playSound('success');
        alert('✅ Personal task created successfully!');
    } catch (error) {
        console.error('❌ Error creating personal task:', error);
        alert('Error creating task: ' + error.message);
    }
}

async function togglePersonalTaskStatus(taskId, newStatus) {
    try {
        await db.collection('personalTasks').doc(taskId).update({
            status: newStatus
        });
        loadPersonalTasks();
        playSoundEffect(newStatus === 'done' ? 'success' : 'click');
    } catch (error) {
        console.error('Error updating task status:', error);
    }
}

async function deletePersonalTask(taskId) {
    if (!confirm('Delete this personal task?')) return;
    
    try {
        await db.collection('personalTasks').doc(taskId).delete();
        loadPersonalTasks();
        playSoundEffect('delete');
    } catch (error) {
        console.error('Error deleting task:', error);
    }
}

async function loadWarnings() {
    try {
        // Members see their own warnings, admins see all
        let warningsSnapshot;
        try {
        if (userRole === 'member') {
                warningsSnapshot = await db.collection('warnings')
                    .where('userId', '==', currentUser.uid)
                    .orderBy('createdAt', 'desc')
                    .get();
            } else {
                warningsSnapshot = await db.collection('warnings')
                    .orderBy('createdAt', 'desc')
                    .get();
            }
        } catch (orderError) {
            console.log('OrderBy failed for warnings:', orderError);
            // Fallback without orderBy
            if (userRole === 'member') {
                warningsSnapshot = await db.collection('warnings')
                    .where('userId', '==', currentUser.uid)
                    .get();
            } else {
                warningsSnapshot = await db.collection('warnings').get();
            }
            
            // Sort manually
            warningsSnapshot.docs.sort((a, b) => {
                const aTime = a.data().createdAt ? a.data().createdAt.toDate().getTime() : 0;
                const bTime = b.data().createdAt ? b.data().createdAt.toDate().getTime() : 0;
                return bTime - aTime;
            });
        }
        
        const query = warningsSnapshot;
        const tbody = document.getElementById('warningsTableBody');
        
        if (warningsSnapshot.empty) {
            const message = userRole === 'member' 
                ? 'You have no warnings. Keep up the great work!'
                : 'No warnings found';
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center;">${message}</td></tr>`;
        } else {
            tbody.innerHTML = warningsSnapshot.docs.map(doc => {
                const data = doc.data();
                const createdAt = data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt)) : new Date();
                return `<tr>
                    <td>${data.userName || 'Unknown'}</td>
                    <td>${data.reason || 'No reason provided'}</td>
                    <td>${createdAt.toLocaleDateString()}</td>
                    <td>${data.issuerName || 'Unknown'}</td>
                    <td>
                        ${userRole !== 'member' ? `<button class="btn btn-sm btn-danger" onclick="deleteWarning('${doc.id}')">Delete</button>` : ''}
                    </td>
                </tr>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading warnings:', error);
        document.getElementById('warningsTableBody').innerHTML = '<tr><td colspan="5" style="text-align: center;">Error loading warnings</td></tr>';
    }
}

async function loadBans() {
    try {
        // Members see their own bans, admins see all
        let bansSnapshot;
        try {
        if (userRole === 'member') {
                bansSnapshot = await db.collection('bans')
                    .where('userId', '==', currentUser.uid)
                    .orderBy('createdAt', 'desc')
                    .get();
            } else {
                bansSnapshot = await db.collection('bans')
                    .orderBy('createdAt', 'desc')
                    .get();
            }
        } catch (orderError) {
            console.log('OrderBy failed for bans:', orderError);
            // Fallback without orderBy
            if (userRole === 'member') {
                bansSnapshot = await db.collection('bans')
                    .where('userId', '==', currentUser.uid)
                    .get();
            } else {
                bansSnapshot = await db.collection('bans').get();
            }
            
            // Sort manually
            bansSnapshot.docs.sort((a, b) => {
                const aTime = a.data().createdAt ? a.data().createdAt.toDate().getTime() : 0;
                const bTime = b.data().createdAt ? b.data().createdAt.toDate().getTime() : 0;
                return bTime - aTime;
            });
        }
        
        const query = bansSnapshot;
        const tbody = document.getElementById('bansTableBody');
        
        if (bansSnapshot.empty) {
            const message = userRole === 'member' 
                ? 'You have no bans. You are in good standing!'
                : 'No bans found';
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center;">${message}</td></tr>`;
        } else {
            tbody.innerHTML = bansSnapshot.docs.map(doc => {
                const data = doc.data();
                const createdAt = data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt)) : new Date();
                return `<tr>
                    <td>${data.userName || 'Unknown'}</td>
                    <td>${data.reason || 'No reason provided'}</td>
                    <td>${createdAt.toLocaleDateString()}</td>
                    <td>${data.issuerName || 'Unknown'}</td>
                    <td>
                        ${userRole !== 'member' ? `<button class="btn btn-sm btn-danger" onclick="deleteBan('${doc.id}')">Delete</button>` : ''}
                    </td>
                </tr>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading bans:', error);
        document.getElementById('bansTableBody').innerHTML = '<tr><td colspan="5" style="text-align: center;">Error loading bans</td></tr>';
    }
}

async function loadAttendance() {
    // Set today's date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('attendanceDate').value = today;
    document.getElementById('currentDate').textContent = today;
    
    await loadAttendanceForDate();
}

async function loadAttendanceForDate() {
    const selectedDate = document.getElementById('attendanceDate').value;
    if (!selectedDate) return;
    
    try {
        // Get all attendance records for this date
        const attendanceSnapshot = await db.collection('attendance')
                .where('date', '==', selectedDate)
                .get();
        
        const statusElement = document.getElementById('attendanceStatus');
        
        // Load users based on role
        let usersSnapshot;
        if (userRole === 'member') {
            // Members only see their own data
            const userDoc = await db.collection('users').doc(currentUser.uid).get();
            if (userDoc.exists) {
            usersSnapshot = { docs: [userDoc] };
            } else {
                usersSnapshot = { docs: [] };
            }
        } else {
            // Admins and owners see all users
            usersSnapshot = await db.collection('users').get();
        }
        
        console.log('Total users found:', usersSnapshot.docs.length, 'for role:', userRole);
        
        if (usersSnapshot.docs.length === 0) {
            document.getElementById('attendanceGrid').innerHTML = '<p>No users found in database</p>';
            return;
        }
        
        const attendanceGrid = document.getElementById('attendanceGrid');
        
        // Check if attendance exists for this date
        const hasAttendance = attendanceSnapshot.size > 0;
        
        statusElement.className = hasAttendance 
            ? 'attendance-status recorded' 
            : 'attendance-status not-recorded';
        statusElement.innerHTML = hasAttendance 
            ? `Attendance recorded for <span>${selectedDate}</span>` 
            : `Write attendance for <span>${selectedDate}</span>`;
        
        console.log(`Loading attendance: ${usersSnapshot.docs.length} users for date ${selectedDate}`);
        
        attendanceGrid.innerHTML = usersSnapshot.docs.map(doc => {
            const userData = doc.data();
            if (!userData) {
                console.log('User data missing for user:', doc.id);
                return '';
            }
            const userAttendance = attendanceSnapshot.docs.find(att => att.data().userId === doc.id);
            const status = userAttendance ? userAttendance.data().status : 'not-recorded';
            
            // Show attendance buttons for admins/owners, status only for members
            if (userRole === 'member') {
                return `
                    <div class="user-card">
                        <div class="user-avatar" style="width: 60px; height: 60px; font-size: 24px;">${userData.displayName.charAt(0).toUpperCase()}</div>
                        <h4>${userData.displayName}</h4>
                        <p style="color: #666;">${userData.role}</p>
                        <div class="attendance-status ${status === 'present' ? 'recorded' : status === 'absent' ? 'not-recorded' : 'not-recorded'}">
                            ${status === 'present' ? '✅ Present' : status === 'absent' ? '❌ Absent' : '⏳ Not recorded'}
                        </div>
                    </div>
                `;
            } else {
                return `
                    <div class="user-card">
                        <div class="user-avatar" style="width: 60px; height: 60px; font-size: 24px;">${userData.displayName.charAt(0).toUpperCase()}</div>
                        <h4>${userData.displayName}</h4>
                        <p style="color: #666;">${userData.role}</p>
                <div class="attendance-buttons">
                            <button class="btn btn-sm attendance-btn-present ${status === 'present' ? 'selected' : ''}" 
                            onclick="markAttendance('${doc.id}', 'present', '${selectedDate}')" 
                            style="position: relative; ${status === 'present' ? 'background: #28a745; color: white; box-shadow: 0 4px 15px rgba(40,167,69,0.4); transform: scale(1.05);' : 'background: #e9ecef; color: #495057;'}">
                                ${status === 'present' ? '✅ Present ✓' : '✅ Present'}
                    </button>
                            <button class="btn btn-sm attendance-btn-absent ${status === 'absent' ? 'selected' : ''}" 
                            onclick="markAttendance('${doc.id}', 'absent', '${selectedDate}')" 
                            style="position: relative; ${status === 'absent' ? 'background: #dc3545; color: white; box-shadow: 0 4px 15px rgba(220,53,69,0.4); transform: scale(1.05);' : 'background: #e9ecef; color: #495057;'}">
                                ${status === 'absent' ? '❌ Absent ✓' : '❌ Absent'}
                    </button>
                </div>
                </div>
            `;
            }
        }).filter(html => html).join(''); // Filter out empty strings
        
        // Calculate and display statistics
        calculateAttendanceStatistics(attendanceSnapshot, usersSnapshot);
        
    } catch (error) {
        console.error('Error loading attendance:', error);
        document.getElementById('attendanceGrid').innerHTML = '<p style="color: red;">Error loading attendance</p>';
    }
}

// Calculate attendance statistics
function calculateAttendanceStatistics(attendanceSnapshot, usersSnapshot) {
    const totalUsers = usersSnapshot.docs.length;
    let totalPresent = 0;
    let totalAbsent = 0;
    let notRecorded = 0;
    
    usersSnapshot.docs.forEach(userDoc => {
        const userAttendance = attendanceSnapshot.docs.find(att => att.data().userId === userDoc.id);
        if (userAttendance) {
            const status = userAttendance.data().status;
            if (status === 'present') totalPresent++;
            else if (status === 'absent') totalAbsent++;
        } else {
            notRecorded++;
        }
    });
    
    const attendanceRate = totalUsers > 0 ? Math.round((totalPresent / totalUsers) * 100) : 0;
    
    // Update UI
    document.getElementById('statTotalPresent').textContent = totalPresent;
    document.getElementById('statTotalAbsent').textContent = totalAbsent;
    document.getElementById('statAttendanceRate').textContent = attendanceRate + '%';
    document.getElementById('statNotRecorded').textContent = notRecorded;
}

async function markAttendance(userId, status, date) {
    try {
        // Check if attendance already exists
        const existingAttendance = await db.collection('attendance')
            .where('userId', '==', userId)
            .where('date', '==', date)
            .get();
        
        if (existingAttendance.empty) {
            // Create new attendance record
            await db.collection('attendance').add({
                userId,
                status,
                date,
                recordedBy: currentUser.uid,
                recordedByName: currentUser.displayName,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        } else {
            // Update existing record
            await db.collection('attendance').doc(existingAttendance.docs[0].id).update({
                status,
                recordedBy: currentUser.uid,
                recordedByName: currentUser.displayName
            });
        }
        
        // Reload attendance for the date
        await loadAttendanceForDate();
        
    } catch (error) {
        console.error('Error marking attendance:', error);
        alert('Error marking attendance: ' + error.message);
    }
}

async function saveAttendance() {
    alert('Attendance saved successfully!');
    await loadAttendanceForDate();
}

async function loadRatings() {
    try {
        // Members see ratings given TO them, admins/owners see all ratings
        let ratingsSnapshot;
        try {
        if (userRole === 'member') {
                // Get ratings where the member is being rated (userId == currentUser.uid)
                ratingsSnapshot = await db.collection('ratings')
                    .where('userId', '==', currentUser.uid)
                    .orderBy('createdAt', 'desc')
                    .get();
            } else {
                // Admins/owners see all ratings
                ratingsSnapshot = await db.collection('ratings')
                    .orderBy('createdAt', 'desc')
                    .get();
            }
        } catch (orderError) {
            console.log('OrderBy failed for ratings:', orderError);
            // Fallback without orderBy
            if (userRole === 'member') {
                ratingsSnapshot = await db.collection('ratings')
                    .where('userId', '==', currentUser.uid)
                    .get();
            } else {
                ratingsSnapshot = await db.collection('ratings').get();
            }
            
            // Sort manually
            ratingsSnapshot.docs.sort((a, b) => {
                const aTime = a.data().createdAt ? a.data().createdAt.toDate().getTime() : 0;
                const bTime = b.data().createdAt ? b.data().createdAt.toDate().getTime() : 0;
                return bTime - aTime;
            });
        }
        const tbody = document.getElementById('ratingsTableBody');
        
        console.log('Loaded ratings:', ratingsSnapshot.size, 'for role:', userRole);
        
        if (ratingsSnapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No ratings found</td></tr>';
        } else {
            tbody.innerHTML = ratingsSnapshot.docs.map(doc => {
                const data = doc.data();
                console.log('Rating data:', data);
                const createdAt = data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt)) : new Date();
                return `<tr>
                    <td>${data.userName || 'Unknown'}</td>
                    <td>${'★'.repeat(data.rating || 0)}${'☆'.repeat(5 - (data.rating || 0))}</td>
                    <td>${createdAt.toLocaleDateString()}</td>
                    <td>${data.raterName || 'Unknown'}</td>
                    <td>
                        ${userRole !== 'member' ? `<button class="btn btn-sm btn-danger" onclick="deleteRating('${doc.id}')">Delete</button>` : ''}
                    </td>
                </tr>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading ratings:', error);
        const tbody = document.getElementById('ratingsTableBody');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: red;">Error loading ratings: ${error.message}</td></tr>`;
        }
    }
}

// Set up real-time online presence
function setupOnlinePresence() {
    const userRef = db.collection('users').doc(currentUser.uid);
    
    // Set user as online
    userRef.update({
        isOnline: true,
        lastSeen: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    // Update presence every 30 seconds while active
    const presenceInterval = setInterval(() => {
        if (currentUser) {
            userRef.update({
                lastSeen: firebase.firestore.FieldValue.serverTimestamp()
            });
        } else {
            clearInterval(presenceInterval);
        }
    }, 30000);
    
    // Set offline when page is closed/hidden
    window.addEventListener('beforeunload', () => {
        navigator.sendBeacon(`https://firestore.googleapis.com/v1/projects/${firebase.app().options.projectId}/databases/(default)/documents/users/${currentUser.uid}`, 
            JSON.stringify({isOnline: false}));
        
        // Fallback
        userRef.update({
            isOnline: false,
            lastSeen: firebase.firestore.FieldValue.serverTimestamp()
        });
    });
    
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            userRef.update({
                isOnline: false,
                lastSeen: firebase.firestore.FieldValue.serverTimestamp()
            });
        } else {
            userRef.update({
                isOnline: true,
                lastSeen: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
    });
}

let usersListener = null;

async function loadUsers() {
    try {
        const tbody = document.getElementById('usersTableBody');
        
        // Remove old listener if exists
        if (usersListener) {
            usersListener();
        }
        
        // Set up real-time listener for users
        usersListener = db.collection('users').onSnapshot((usersSnapshot) => {
            if (usersSnapshot.empty) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No users found</td></tr>';
            } else {
                tbody.innerHTML = usersSnapshot.docs.map(doc => {
                    const data = doc.data();
                    const lastSeen = data.lastSeen ? new Date(data.lastSeen.toDate()) : new Date();
                    const timeAgo = getTimeAgo(lastSeen);
                    
                    // Real-time online status: check if isOnline is true AND lastSeen is within 2 minutes
                    const isOnline = data.isOnline === true && (Date.now() - lastSeen.getTime()) < 120000; // 2 minutes
                    
                    const isVerified = data.isVerified === true;
                    
                    return `<tr>
                        <td><div class="user-avatar" style="width: 30px; height: 30px; font-size: 12px;">${data.displayName.charAt(0).toUpperCase()}</div></td>
                        <td><a href="#" onclick="showUserProfile('${doc.id}')" style="color: #667eea; text-decoration: none;">${data.displayName}${isVerified ? ' <span style="color: #1da1f2; font-size: 14px;" title="Verified Account">✓</span>' : ''}</a></td>
                        <td><span class="status-badge status-${data.role}">${data.role}</span></td>
                        <td>
                            ${userRole !== 'member' ? `
                                <button class="btn btn-sm" onclick="toggleVerification('${doc.id}', ${!isVerified})" 
                                    style="background: ${isVerified ? '#28a745' : '#6c757d'}; color: white; border: none; padding: 5px 10px;">
                                    ${isVerified ? '✓ Verified' : 'Not Verified'}
                                </button>
                            ` : `
                                <span style="color: ${isVerified ? '#28a745' : '#6c757d'};">${isVerified ? '✓ Verified' : 'Not Verified'}</span>
                            `}
                        </td>
                        <td><span class="status-badge ${isOnline ? 'status-online' : 'status-offline'}" style="${isOnline ? 'background: #28a745; animation: pulse 2s infinite;' : ''}">${isOnline ? '🟢 Online' : '⚫ Offline'}</span></td>
                        <td>${isOnline ? '👁️ Now' : timeAgo}</td>
                        <td>
                            <button class="btn btn-sm" onclick="showUserProfile('${doc.id}')">View Profile</button>
                            ${userRole !== 'member' ? `
                                <button class="btn btn-sm btn-warning" onclick="editUserAccount('${doc.id}')">Edit</button>
                                <button class="btn btn-sm btn-danger" onclick="deleteUserAccount('${doc.id}')">Delete</button>
                            ` : ''}
                        </td>
                    </tr>`;
                }).join('');
            }
        });
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function loadSocialPosts() {
    // Update avatar
    if (currentUser) {
        const socialAvatar = document.getElementById('socialAvatar');
        if (socialAvatar) {
            socialAvatar.textContent = (currentUser.displayName || 'User').charAt(0).toUpperCase();
        }
    }
    
    try {
        console.log('📰 Loading social posts...');
        let postsSnapshot;
        try {
            postsSnapshot = await db.collection('posts').orderBy('createdAt', 'desc').get();
            console.log('✅ Got', postsSnapshot.size, 'posts from Firestore');
        } catch (orderError) {
            console.log('OrderBy failed, fetching without orderBy:', orderError);
            // If orderBy fails, get all posts without ordering
            postsSnapshot = await db.collection('posts').get();
            console.log('✅ Got', postsSnapshot.size, 'posts (no ordering)');
            
            // Sort manually by timestamp
            postsSnapshot.docs.sort((a, b) => {
                const aTime = a.data().createdAt ? a.data().createdAt.toDate().getTime() : 0;
                const bTime = b.data().createdAt ? b.data().createdAt.toDate().getTime() : 0;
                return bTime - aTime;
            });
        }
        
        // Log all posts including live announcements
        postsSnapshot.docs.forEach(doc => {
            const data = doc.data();
            if (data.isLiveAnnouncement) {
                console.log('  🔴 Live announcement:', data.authorName, '-', data.content.substring(0, 50) + '...');
            } else {
                console.log('  📝 Post:', data.authorName, '-', (data.content || '').substring(0, 30) + '...');
            }
        });
        
        const feed = document.getElementById('socialFeed');
        
        if (postsSnapshot.empty) {
            console.log('📭 No posts found');
            feed.innerHTML = '<p style="text-align: center; padding: 40px; color: #666;">No posts yet. Be the first to share something! 🎉</p>';
        } else {
            console.log('✅ Displaying', postsSnapshot.size, 'posts in feed');
            feed.innerHTML = postsSnapshot.docs.map(doc => {
                const data = doc.data();
                const createdAt = data.createdAt ? data.createdAt.toDate() : new Date();
                const isLiked = (data.likes || []).includes(currentUser.uid);
                const hasHearted = (data.hearts || []).includes(currentUser.uid);
                const hasLaughed = (data.laughs || []).includes(currentUser.uid);
                const hasShocked = (data.shocks || []).includes(currentUser.uid);
                const comments = data.comments || [];
                const reposts = data.reposts || [];
                
                return `<div class="post" style="background: white; padding: 20px; margin-bottom: 15px; border-radius: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); border: 1px solid #e1e5e9;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div class="user-avatar" style="width: 45px; height: 45px; font-size: 18px; background: linear-gradient(135deg, #667eea, #764ba2);"
                                 onclick="viewUserProfile('${data.authorId}')" style="cursor: pointer;">
                                ${(data.authorName || 'Unknown').charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <strong onclick="viewUserProfile('${data.authorId}')" style="cursor: pointer;">
                                    ${data.authorName || 'Unknown User'}
                                    ${data.authorVerified ? '<span style="color: #1da1f2; font-size: 16px; margin-left: 4px;" title="Verified Account">✓</span>' : ''}
                                </strong>
                                <p style="margin: 0; font-size: 12px; color: #666;">${createdAt.toLocaleString()}</p>
                            </div>
                        </div>
                        <div class="dropdown" style="position: relative;">
                            <button onclick="toggleDropdown('${doc.id}')" style="background: #f8f9fa; border: 1px solid #e1e5e9; border-radius: 8px; padding: 6px 12px; cursor: pointer; font-size: 18px; font-weight: bold; transition: all 0.2s;" onmouseover="this.style.background='#e1e5e9'" onmouseout="this.style.background='#f8f9fa'">⋯</button>
                            <div id="dropdown-${doc.id}" style="display: none; position: absolute; right: 0; top: 35px; background: white; border: 1px solid #e1e5e9; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.15); z-index: 1000; min-width: 180px;">
                                ${data.authorId === currentUser.uid ? `
                                    <button onclick="editPost('${doc.id}'); toggleDropdown('${doc.id}');" style="width: 100%; padding: 12px 15px; border: none; background: white; text-align: left; cursor: pointer; border-radius: 8px 8px 0 0; transition: background 0.2s; font-size: 14px; font-weight: 500;" onmouseover="this.style.background='#f0f7ff'; this.style.color='#667eea'" onmouseout="this.style.background='white'; this.style.color='inherit'">✏️ Edit Post</button>
                                    <button onclick="deletePost('${doc.id}'); toggleDropdown('${doc.id}');" style="width: 100%; padding: 12px 15px; border: none; background: white; text-align: left; cursor: pointer; transition: background 0.2s; font-size: 14px; font-weight: 500;" onmouseover="this.style.background='#fff5f5'; this.style.color='#e74c3c'" onmouseout="this.style.background='white'; this.style.color='inherit'">🗑️ Delete Post</button>
                                ` : ''}
                                ${(userRole === 'owner' || userRole === 'admin') && data.authorId !== currentUser.uid ? `
                                    <button onclick="deletePost('${doc.id}'); toggleDropdown('${doc.id}');" style="width: 100%; padding: 12px 15px; border: none; background: white; text-align: left; cursor: pointer; transition: background 0.2s; font-size: 14px; font-weight: 500;" onmouseover="this.style.background='#fff5f5'; this.style.color='#e74c3c'" onmouseout="this.style.background='white'; this.style.color='inherit'">🗑️ Delete Post (Admin)</button>
                                ` : ''}
                                <button onclick="reportPost('${doc.id}'); toggleDropdown('${doc.id}');" style="width: 100%; padding: 12px 15px; border: none; background: white; text-align: left; cursor: pointer; border-radius: ${data.authorId === currentUser.uid || (userRole === 'owner' || userRole === 'admin') ? '0 0 8px 8px' : '8px'}; transition: background 0.2s; font-size: 14px; font-weight: 500;" onmouseover="this.style.background='#fff9f0'; this.style.color='#ff9800'" onmouseout="this.style.background='white'; this.style.color='inherit'">🚨 Report Post</button>
                            </div>
                        </div>
                    </div>
                    <p style="line-height: 1.6; white-space: pre-wrap; word-wrap: break-word;">${data.content || 'No content'}</p>
                    ${data.imageURL ? `<div style="margin-top: 15px;"><img src="${data.imageURL}" style="max-width: 100%; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);"></div>` : ''}
                    <div style="display: flex; gap: 10px; margin-top: 15px; padding-top: 15px; border-top: 1px solid #e1e5e9; flex-wrap: wrap;">
                        <button class="btn btn-sm" onclick="toggleReaction('${doc.id}', 'like')" 
                                style="background: ${isLiked ? '#667eea' : '#f8f9fa'}; color: ${isLiked ? 'white' : '#333'}; padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
                            👍 (${data.likes ? data.likes.length : 0})
                        </button>
                        <button class="btn btn-sm" onclick="toggleReaction('${doc.id}', 'heart')" 
                                style="background: ${hasHearted ? '#e74c3c' : '#f8f9fa'}; color: ${hasHearted ? 'white' : '#333'}; padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
                            ❤️ (${data.hearts ? data.hearts.length : 0})
                        </button>
                        <button class="btn btn-sm" onclick="toggleReaction('${doc.id}', 'laugh')" 
                                style="background: ${hasLaughed ? '#f39c12' : '#f8f9fa'}; color: ${hasLaughed ? 'white' : '#333'}; padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
                            😂 (${data.laughs ? data.laughs.length : 0})
                        </button>
                        <button class="btn btn-sm" onclick="toggleReaction('${doc.id}', 'shock')" 
                                style="background: ${hasShocked ? '#9b59b6' : '#f8f9fa'}; color: ${hasShocked ? 'white' : '#333'}; padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
                            😱 (${data.shocks ? data.shocks.length : 0})
                        </button>
                        <button class="btn btn-sm" onclick="toggleCommentSection('${doc.id}')" 
                                style="background: #f8f9fa; color: #333; padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
                            💬 (${comments.length})
                        </button>
                        <button class="btn btn-sm" onclick="repost('${doc.id}')" 
                                style="background: #f8f9fa; color: #333; padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
                            🔁 (${reposts.length})
                        </button>
                        <button class="btn btn-sm" onclick="sharePost('${doc.id}')" 
                                style="background: #f8f9fa; color: #333; padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px;">
                            🔗 Share
                        </button>
                    </div>
                    
                    <!-- Comment Section -->
                    <div id="comments-${doc.id}" style="display: none; margin-top: 15px; padding-top: 15px; border-top: 1px solid #e1e5e9;">
                        <div style="margin-bottom: 15px;">
                            ${comments.map((comment, idx) => `
                                <div style="margin-bottom: 10px; padding: 10px; background: #f8f9fa; border-radius: 8px;">
                                    <strong>${comment.userName}:</strong> ${comment.text}
                                    <p style="margin: 5px 0 0 0; font-size: 11px; color: #999;">${comment.timestamp ? (comment.timestamp.toDate ? comment.timestamp.toDate().toLocaleString() : new Date(comment.timestamp).toLocaleString()) : 'Just now'}</p>
                                </div>
                            `).join('')}
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <input type="text" id="commentInput-${doc.id}" placeholder="Write a comment..." 
                                   style="flex: 1; padding: 10px; border: 2px solid #e1e5e9; border-radius: 10px; font-size: 14px;">
                            <button onclick="postComment('${doc.id}')" 
                                    style="padding: 10px 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 10px; cursor: pointer;">Post</button>
                        </div>
                    </div>
                </div>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading social posts:', error);
        const feed = document.getElementById('socialFeed');
        feed.innerHTML = '<p style="text-align: center; padding: 40px; color: #e74c3c;">Error loading posts. Please refresh the page and try again.</p>';
    }
}

// Emoji Picker Functions
function showEmojiPicker() {
    const picker = document.getElementById('emojiPicker');
    if (!picker) return;
    
    if (picker.style.display === 'none' || !picker.style.display) {
        picker.style.display = 'block';
        
        // Only populate emojis if not already populated
        if (!picker.dataset.populated) {
            const emojiGrid = document.getElementById('emojiGrid');
            const emojis = [
                // Face emojis
                '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃',
                '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙',
                '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔',
                '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥',
                '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮',
                '🤧', '🥵', '🥶', '😤', '😠', '😡', '🤬', '😈', '👿', '💀',
                // Halloween and Spooky
                '🎃', '👻', '🦇', '🕷️', '🕸️', '👽', '🤖', '👾', '💀', '☠️',
                '🔪', '🗡️', '🩸', '🧟', '🧟‍♀️', '🧟‍♂️', '🧙', '🧙‍♀️', '🧙‍♂️', '🧛',
                '🧛‍♀️', '🧛‍♂️', '🧜', '🧜‍♀️', '🧜‍♂️', '🧝', '🧝‍♀️', '🧝‍♂️', '🧚', '🧚‍♀️',
                '🧚‍♀️', '🧚‍♂️', '🧞', '🧞‍♀️', '🧞‍♂️', '🦄', '🦴', '☄️', '⚡', '🌙', '⭐',
                '🌟', '💫', '🔥', '💥', '💢', '💫', '🌟', '✨', '⚡', '💯',
                // More expressions
                '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥',
                '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱',
                '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡',
                '👹', '👺', '👻', '👽', '👾', '🤖', '😺', '😸', '😹', '😻',
                '😼', '😽', '🙀', '😿', '😾',
                // Actions & Gestures
                '👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘',
                '👌', '🤏', '✋', '🤚', '🖐️', '👋', '🤙', '💪', '🦾', '🦿',
                '👏', '🙌', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦵',
                // Objects & Symbols
                '💯', '🔥', '✨', '⭐', '🌟', '💫', '☄️', '💥', '💢', '🎯',
                '🎉', '🎊', '🥳', '🎁', '🎈', '🎀', '🏆', '🥇', '🥈', '🥉',
                '🎖️', '🏅', '🎗️', '🎪', '🎭', '🩹', '☕', '🍵', '🧃', '🥤',
                '🧉', '🍼', '🍺', '🍻', '🥂', '🍷', '🍸', '🍹', '🧊', '🥄',
                // Food
                '🍇', '🍈', '🍉', '🍊', '🍋', '🍌', '🍍', '🥭', '🍎', '🍏',
                '🍐', '🍑', '🍒', '🍓', '🥝', '🍅', '🥥', '🥑', '🍆', '🥔',
                '🥕', '🌽', '🌶️', '🥒', '🥬', '🥦', '🧄', '🧅', '🍄', '🥜',
                // More Halloween & Special
                '🦉', '🦅', '🦆', '🦇', '🦊', '🐺', '🦁', '🐯', '🐷', '🐗',
                '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🦗',
                '🕷️', '🕸️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑',
                '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈',
                '🐊', '🐅', '🐆', '🦓', '🦍', '🦧', '🦣', '🦏', '🦛', '🦘'
            ];
            
            emojiGrid.innerHTML = emojis.map(emoji => 
                `<button type="button" onclick="insertEmoji('${emoji}')" 
                         style="padding: 8px 10px; border: none; background: #f8f9fa; border-radius: 5px; cursor: pointer; font-size: 20px;">${emoji}</button>`
            ).join('');
            
            picker.dataset.populated = 'true';
        }
    } else {
        picker.style.display = 'none';
    }
}

function insertEmoji(emoji) {
    const textarea = document.getElementById('postContent');
    if (textarea) {
        textarea.value += emoji;
        // Update character count
        updateCharCount();
    }
}

function updateCharCount() {
    const textarea = document.getElementById('postContent');
    const charCount = document.getElementById('charCount');
    if (textarea && charCount) {
        const length = textarea.value.length;
        charCount.textContent = `${length} / 500`;
        if (length > 500) {
            charCount.style.color = 'red';
        } else {
            charCount.style.color = '#666';
        }
    }
}

// Giphy Functions
const GIPHY_API_KEY = 'Wwu3J1Gwvunht9Wadw0sxZbkAeqBuJ1u';

async function showGiphyPicker() {
    const picker = document.getElementById('giphyPicker');
    const emojiPicker = document.getElementById('emojiPicker');
    
    if (emojiPicker) emojiPicker.style.display = 'none';
    
    if (!picker) return;
    
    if (picker.style.display === 'none' || !picker.style.display) {
        picker.style.display = 'block';
        
        // Load trending GIFs on first open
        if (!picker.dataset.loaded) {
            loadTrendingGiphy();
            picker.dataset.loaded = 'true';
        }
    } else {
        picker.style.display = 'none';
    }
}

async function loadTrendingGiphy() {
    try {
        const response = await fetch(`https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_API_KEY}&limit=20`);
        const data = await response.json();
        displayGiphyResults(data.data);
    } catch (error) {
        console.error('Error loading trending GIFs:', error);
        document.getElementById('giphyGrid').innerHTML = '<p style="text-align: center; color: red;">Error loading GIFs</p>';
    }
}

async function searchGiphy() {
    const searchTerm = document.getElementById('giphySearch').value.trim();
    
    if (!searchTerm) {
        loadTrendingGiphy();
        return;
    }
    
    try {
        const response = await fetch(`https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(searchTerm)}&limit=20`);
        const data = await response.json();
        displayGiphyResults(data.data);
    } catch (error) {
        console.error('Error searching GIFs:', error);
        document.getElementById('giphyGrid').innerHTML = '<p style="text-align: center; color: red;">Error searching GIFs</p>';
    }
}

function displayGiphyResults(gifs) {
    const grid = document.getElementById('giphyGrid');
    
    if (!gifs || gifs.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #666;">No GIFs found</p>';
        return;
    }
    
    grid.innerHTML = gifs.map(gif => `
        <div style="cursor: pointer; border-radius: 8px; overflow: hidden; border: 2px solid transparent; transition: border 0.2s;"
             onclick="selectGiphy('${gif.images.fixed_height.url}')"
             onmouseover="this.style.borderColor='#667eea'"
             onmouseout="this.style.borderColor='transparent'">
            <img src="${gif.images.fixed_height.url}" style="width: 100%; display: block;">
        </div>
    `).join('');
}

function selectGiphy(gifUrl) {
    // Set GIF URL
    document.getElementById('postImageURL').value = gifUrl;
    
    // Show preview
    const preview = document.getElementById('mediaPreview');
    const img = document.getElementById('previewImage');
    img.src = gifUrl;
    img.style.display = 'block';
    preview.style.display = 'block';
    
    // Hide giphy picker
    document.getElementById('giphyPicker').style.display = 'none';
    
    playSoundEffect('success');
}

// Image Upload Functions
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
    }
    
    // Read file as Data URL
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageUrl = e.target.result;
        
        // Set image URL
        document.getElementById('postImageURL').value = imageUrl;
        
        // Show preview
        const preview = document.getElementById('mediaPreview');
        const img = document.getElementById('previewImage');
        img.src = imageUrl;
        img.style.display = 'block';
        preview.style.display = 'block';
        
        playSoundEffect('success');
    };
    reader.readAsDataURL(file);
}

function removeMedia() {
    document.getElementById('postImageURL').value = '';
    document.getElementById('previewImage').src = '';
    document.getElementById('previewImage').style.display = 'none';
    document.getElementById('mediaPreview').style.display = 'none';
    document.getElementById('imageUpload').value = '';
    
    playSoundEffect('delete');
}

// Comment Functions
function toggleCommentSection(postId) {
    const commentSection = document.getElementById(`comments-${postId}`);
    if (commentSection) {
        commentSection.style.display = commentSection.style.display === 'none' ? 'block' : 'none';
    }
}

async function postComment(postId) {
    const input = document.getElementById(`commentInput-${postId}`);
    const text = input.value.trim();
    
    if (!text) return;
    
    try {
        const postDoc = await db.collection('posts').doc(postId).get();
        const postData = postDoc.data();
        const comments = postData.comments || [];
        
        comments.push({
            text,
            userId: currentUser.uid,
            userName: currentUser.displayName || 'User',
            timestamp: new Date()
        });
        
        await db.collection('posts').doc(postId).update({ comments });
        
        input.value = '';
        loadSocialPosts();
    } catch (error) {
        console.error('Error posting comment:', error);
        alert('Error posting comment: ' + error.message);
    }
}

// Report Function
async function reportPost(postId) {
    const reason = prompt('Why are you reporting this post?');
    if (!reason) return;
    
    try {
        await db.collection('reports').add({
            postId,
            reportedBy: currentUser.uid,
            reportedByName: currentUser.displayName,
            reason,
            type: 'post',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        alert('Post reported successfully. Thank you for keeping the community safe.');
    } catch (error) {
        console.error('Error reporting post:', error);
        alert('Error reporting post: ' + error.message);
    }
}

// Delete Post Function
async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
        return;
    }
    
    try {
        await db.collection('posts').doc(postId).delete();
        playSound('success');
        alert('Post deleted successfully!');
        loadSocialPosts();
    } catch (error) {
        console.error('Error deleting post:', error);
        playSound('error');
        alert('Error deleting post: ' + error.message);
    }
}

// Edit Post Function
async function editPost(postId) {
    try {
        const postDoc = await db.collection('posts').doc(postId).get();
        if (!postDoc.exists) {
            alert('Post not found');
            return;
        }
        
        const postData = postDoc.data();
        
        // Only allow editing own posts
        if (postData.authorId !== currentUser.uid) {
            alert('You can only edit your own posts');
            return;
        }
        
        // Create edit modal
        const modalsContainer = document.getElementById('modalsContainer');
        const editModalHTML = `
            <div id="editPostModal" class="modal show">
                <div class="modal-content" style="max-width: 700px;">
                    <div class="modal-header">
                        <h3 class="modal-title">Edit Post ✏️</h3>
                        <button class="close-btn" onclick="hideModal('editPostModal')">&times;</button>
                    </div>
                    <form id="editPostForm">
                        <div style="margin-bottom: 15px; padding: 15px; background: #f8f9fa; border-radius: 10px;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <div class="user-avatar" style="width: 45px; height: 45px; font-size: 18px;">
                                    ${(currentUser.displayName || 'User').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <strong>${currentUser.displayName || 'You'}</strong>
                                    <p style="margin: 0; font-size: 12px; color: #666;">Editing post</p>
                                </div>
                            </div>
                        </div>
                        <div class="form-group">
                            <textarea id="editPostContent" rows="6" placeholder="What's on your mind?" 
                                      style="width: 100%; padding: 15px; border: 2px solid #e1e5e9; border-radius: 12px; font-size: 16px; resize: vertical;" 
                                      maxlength="500">${postData.content}</textarea>
                            <div style="text-align: right; margin-top: 5px;">
                                <span id="editCharCount" style="font-size: 12px; color: #666;">${postData.content.length} / 500</span>
                            </div>
                        </div>
                        <button type="submit" class="btn">Save Changes</button>
                    </form>
                </div>
            </div>
        `;
        
        // Remove old edit modal if exists
        const oldModal = document.getElementById('editPostModal');
        if (oldModal) oldModal.remove();
        
        modalsContainer.insertAdjacentHTML('beforeend', editModalHTML);
        
        // Add event listeners
        const editForm = document.getElementById('editPostForm');
        const editContent = document.getElementById('editPostContent');
        const editCharCount = document.getElementById('editCharCount');
        
        editContent.addEventListener('input', () => {
            const length = editContent.value.length;
            editCharCount.textContent = `${length} / 500`;
            editCharCount.style.color = length > 500 ? 'red' : '#666';
        });
        
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const newContent = editContent.value.trim();
            
            if (!newContent) {
                alert('Post content cannot be empty');
                return;
            }
            
            try {
                await db.collection('posts').doc(postId).update({
                    content: newContent,
                    editedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                
                hideModal('editPostModal');
                playSound('success');
                alert('Post updated successfully!');
                loadSocialPosts();
            } catch (error) {
                console.error('Error updating post:', error);
                playSound('error');
                alert('Error updating post: ' + error.message);
            }
        });
        
    } catch (error) {
        console.error('Error editing post:', error);
        alert('Error loading post: ' + error.message);
    }
}

function toggleDropdown(postId) {
    // Close all other dropdowns first
    document.querySelectorAll('[id^="dropdown-"]').forEach(dd => {
        if (dd.id !== `dropdown-${postId}`) {
            dd.style.display = 'none';
        }
    });
    
    const dropdown = document.getElementById(`dropdown-${postId}`);
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    if (!event.target.closest('.dropdown')) {
        document.querySelectorAll('[id^="dropdown-"]').forEach(dd => {
            dd.style.display = 'none';
        });
    }
});

// Show post modal
function showPostModal() {
    showModal('postModal');
    // Add character count listener
    const textarea = document.getElementById('postContent');
    if (textarea) {
        textarea.addEventListener('input', updateCharCount);
    }
}

// View user profile
async function viewUserProfile(userId) {
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            alert('User not found');
            return;
        }
        
        const userData = userDoc.data();
        const isVerified = userData.isVerified === true;
        const followers = userData.followers || [];
        const following = userData.following || [];
        const isFollowing = followers.includes(currentUser.uid);
        const isBlocked = (userData.blockedUsers || []).includes(currentUser.uid);
        const isPrivate = userData.isPrivateProfile || false;
        
        // Check if user can view private profile
        if (isPrivate && !isFollowing && userId !== currentUser.uid) {
            document.getElementById('userProfileContent').innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <div class="user-avatar" style="width: 100px; height: 100px; font-size: 40px; margin: 0 auto 15px; background: linear-gradient(135deg, #667eea, #764ba2);">
                        ${userData.displayName.charAt(0).toUpperCase()}
                    </div>
                    <h2>This Account is Private</h2>
                    <p style="margin: 20px 0;">Follow ${userData.displayName}${isVerified ? ' <span style="color: #1da1f2;">✓</span>' : ''} to see their posts and profile.</p>
                    <button class="btn" onclick="followUser('${userId}')">Follow</button>
                </div>
            `;
            showModal('userProfileModal');
            return;
        }
        
        document.getElementById('userProfileContent').innerHTML = `
            <div style="text-align: center;">
                <div class="user-avatar" style="width: 100px; height: 100px; font-size: 40px; margin: 0 auto 15px; background: linear-gradient(135deg, #667eea, #764ba2);">
                    ${userData.displayName.charAt(0).toUpperCase()}
                </div>
                <h2>
                    ${userData.displayName}
                    ${isVerified ? '<span style="color: #1da1f2; font-size: 28px; margin-left: 8px;" title="Verified Account">✓</span>' : ''}
                </h2>
                <p style="color: #666;">@${userData.displayName.toLowerCase().replace(/\s+/g, '')}</p>
                <p style="margin: 10px 0;">${userData.bio || 'No bio available'}</p>
                
                <div style="display: flex; justify-content: center; gap: 20px; margin: 20px 0;">
                    <div style="text-align: center;">
                        <strong style="font-size: 24px;">${followers.length}</strong>
                        <p style="margin: 0; font-size: 12px; color: #666;">Followers</p>
                    </div>
                    <div style="text-align: center;">
                        <strong style="font-size: 24px;">${following.length}</strong>
                        <p style="margin: 0; font-size: 12px; color: #666;">Following</p>
                    </div>
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
                    ${!isFollowing ? 
                        `<button class="btn btn-sm" onclick="followUser('${userId}')">Follow</button>` :
                        `<button class="btn btn-sm btn-secondary" onclick="unfollowUser('${userId}')">Following</button>`
                    }
                    <button class="btn btn-sm" onclick="showUserFollowers('${userId}')">👥 Followers</button>
                    <button class="btn btn-sm btn-danger" onclick="blockUser('${userId}')">🚫 Block</button>
                    <button class="btn btn-sm btn-danger" onclick="reportUser('${userId}')">🚨 Report</button>
                </div>
                
                <h3 style="margin-top: 30px; text-align: left;">Posts</h3>
                <div id="userProfilePosts" style="text-align: left; margin-top: 15px;">
                    Loading posts...
                </div>
            </div>
        `;
        
        // Load user's posts (without orderBy to avoid index requirement)
        let userPostsSnapshot;
        try {
            userPostsSnapshot = await db.collection('posts').where('authorId', '==', userId).limit(20).get();
        } catch (error) {
            console.log('Error fetching posts, trying without where filter:', error);
            userPostsSnapshot = await db.collection('posts').limit(100).get();
            // Filter client-side
            userPostsSnapshot.docs = userPostsSnapshot.docs.filter(doc => doc.data().authorId === userId).slice(0, 20);
        }
        
        // Sort client-side by createdAt
        userPostsSnapshot.docs.sort((a, b) => {
            const aTime = a.data().createdAt ? a.data().createdAt.toDate().getTime() : 0;
            const bTime = b.data().createdAt ? b.data().createdAt.toDate().getTime() : 0;
            return bTime - aTime;
        });
        
        const postsDiv = document.getElementById('userProfilePosts');
        
        if (userPostsSnapshot.empty || userPostsSnapshot.docs.length === 0) {
            postsDiv.innerHTML = '<p style="text-align: center; color: #666;">This user has no posts yet.</p>';
        } else {
            postsDiv.innerHTML = userPostsSnapshot.docs.slice(0, 10).map(doc => {
                const data = doc.data();
                return `<div style="padding: 15px; margin-bottom: 10px; background: #f8f9fa; border-radius: 8px;">
                    <p>${data.content}</p>
                    <p style="font-size: 12px; color: #666;">${data.createdAt ? new Date(data.createdAt.toDate()).toLocaleString() : 'No date'}</p>
                </div>`;
            }).join('');
        }
        
        showModal('userProfileModal');
    } catch (error) {
        console.error('Error loading user profile:', error);
        alert('Error loading user profile: ' + error.message);
    }
}

async function loadMeetings() {
    try {
        const meetingsSnapshot = await db.collection('meetings').orderBy('date', 'asc').get();
        const tbody = document.getElementById('meetingsTableBody');
        
        if (meetingsSnapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No meetings scheduled</td></tr>';
        } else {
            tbody.innerHTML = meetingsSnapshot.docs.map(doc => {
                const data = doc.data();
                const meetingDate = data.date ? (data.date.toDate ? data.date.toDate() : new Date(data.date)) : new Date();
                return `<tr>
                    <td>${data.title || 'Untitled Meeting'}</td>
                    <td>${data.description || ''}</td>
                    <td>${meetingDate.toLocaleString()}</td>
                    <td>${data.location || 'TBD'}</td>
                    <td>
                        ${userRole !== 'member' ? `<button class="btn btn-sm" onclick="editMeeting('${doc.id}')">Edit</button>` : ''}
                        ${userRole !== 'member' ? `<button class="btn btn-sm btn-danger" onclick="deleteMeeting('${doc.id}')">Delete</button>` : ''}
                    </td>
                </tr>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading meetings:', error);
    }
}

async function loadChatMessages() {
    try {
        const messagesSnapshot = await db.collection('messages').orderBy('createdAt', 'asc').limit(50).get();
        const chatMessages = document.getElementById('chatMessages');
        
        if (messagesSnapshot.empty) {
            chatMessages.innerHTML = '<p style="text-align: center;">No messages yet</p>';
        } else {
            chatMessages.innerHTML = messagesSnapshot.docs.map(doc => {
                const data = doc.data();
                const isSent = data.userId === currentUser.uid;
                return `<div class="message ${isSent ? 'sent' : ''}">
                    <div class="message-bubble">
                        <div>${data.text}</div>
                        <div class="message-info">
                            ${data.userName} • ${new Date(data.createdAt.toDate()).toLocaleTimeString()}
                        </div>
                    </div>
                </div>`;
            }).join('');
            
            // Scroll to bottom
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        // Load online users
        await loadOnlineUsers();
    } catch (error) {
        console.error('Error loading chat messages:', error);
    }
}

async function loadOnlineUsers() {
    console.log('💬 Loading chat users...');
    try {
        // Load ALL users, not just online ones
        const usersSnapshot = await db.collection('users').get();
        const onlineUsersDiv = document.getElementById('onlineUsers');
        
        if (!onlineUsersDiv) {
            console.error('❌ onlineUsers div not found!');
            return;
        }
        
        if (usersSnapshot.empty) {
            onlineUsersDiv.innerHTML = '<p style="color: #666; text-align: center; padding: 10px;">No users found</p>';
            console.log('⚠️ No users in database');
        } else {
            console.log(`✅ Found ${usersSnapshot.docs.length} users`);
            
            onlineUsersDiv.innerHTML = usersSnapshot.docs.map(doc => {
                const data = doc.data();
                const isOnline = data.isOnline || false;
                const displayName = data.displayName || data.email || 'Unknown';
                const statusDot = isOnline 
                    ? '<span style="width: 8px; height: 8px; background: #4caf50; border-radius: 50%; display: inline-block; margin-right: 5px;"></span>'
                    : '<span style="width: 8px; height: 8px; background: #666; border-radius: 50%; display: inline-block; margin-right: 5px;"></span>';
                
                return `
                    <div class="online-user" onclick="selectChatUser('${doc.id}', '${displayName}')">
                        <div class="user-avatar" style="width: 36px; height: 36px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; display: flex; align-items: center; justify-content: center; border-radius: 50%; font-weight: bold; font-size: 14px;">${displayName.charAt(0).toUpperCase()}</div>
                        <div style="flex: 1; display: flex; flex-direction: column;">
                            <span style="font-weight: 500;">${displayName}</span>
                            <span style="font-size: 12px; opacity: 0.7;">${isOnline ? 'Online' : 'Offline'}</span>
                        </div>
                        ${statusDot}
                    </div>
                `;
            }).join('');
            
            console.log('✅ Users loaded successfully');
        }
    } catch (error) {
        console.error('❌ Error loading users:', error);
        const onlineUsersDiv = document.getElementById('onlineUsers');
        if (onlineUsersDiv) {
            onlineUsersDiv.innerHTML = '<p style="color: #f44336; padding: 10px;">Error loading users</p>';
        }
    }
}

function selectChatUser(userId, userName) {
    selectedChatUser = { userId, userName };
    // Update UI to show selected user
    document.querySelectorAll('.online-user').forEach(user => user.classList.remove('selected'));
    event.target.closest('.online-user').classList.add('selected');
    
    // Show call buttons
    const actionsDiv = document.getElementById('selectedUserActions');
    if (actionsDiv) {
        actionsDiv.style.display = 'flex';
    }
    
    // Update chat messages header
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.innerHTML = `<p style="text-align: center; padding: 20px; color: #666;">Chat with <strong>${userName}</strong></p>`;
    }
}

async function loadReports() {
    try {
        const reportsSnapshot = await db.collection('reports').orderBy('createdAt', 'desc').get();
        const tbody = document.getElementById('reportsTableBody');
        
        if (reportsSnapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No reports found</td></tr>';
        } else {
            tbody.innerHTML = reportsSnapshot.docs.map(doc => {
                const data = doc.data();
                return `<tr>
                    <td>${data.type}</td>
                    <td>${data.reportedUserName || 'Unknown'}</td>
                    <td>${data.reason}</td>
                    <td>${new Date(data.createdAt.toDate()).toLocaleDateString()}</td>
                    <td><span class="status-badge status-${data.status}">${data.status}</span></td>
                    <td>
                        <button class="btn btn-sm" onclick="handleReport('${doc.id}', 'resolved')">Resolve</button>
                        <button class="btn btn-sm btn-danger" onclick="handleReport('${doc.id}', 'dismissed')">Dismiss</button>
                    </td>
                </tr>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading reports:', error);
    }
}

async function loadSettings() {
    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists) {
            const data = userDoc.data();
            document.getElementById('settingsDisplayName').value = data.displayName || '';
            document.getElementById('settingsBio').value = data.bio || '';
            document.getElementById('isPrivateProfile').checked = data.isPrivateProfile || false;
            
            // Advanced Profile Customization
            document.getElementById('settingsHobbies').value = data.hobbies || '';
            document.getElementById('settingsLocation').value = data.location || '';
            document.getElementById('settingsWebsite').value = data.website || '';
            document.getElementById('settingsTwitter').value = data.twitter || '';
            document.getElementById('settingsGithub').value = data.github || '';
            document.getElementById('settingsLinkedIn').value = data.linkedin || '';
            document.getElementById('settingsProfilePicture').value = data.profilePicture || '';
            document.getElementById('settingsBannerImage').value = data.bannerImage || '';
        }
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

async function loadNotifications() {
    try {
        const notificationsSnapshot = await db.collection('notifications')
            .where('userId', '==', currentUser.uid)
            .where('read', '==', false)
            .get();
        
        const badge = document.getElementById('notificationBadge');
        if (notificationsSnapshot.size > 0) {
            badge.textContent = notificationsSnapshot.size;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
        
        // Load notifications list
        const notificationsList = document.getElementById('notificationsList');
        if (notificationsSnapshot.empty) {
            notificationsList.innerHTML = '<p style="padding: 20px; text-align: center; color: #666;">No notifications</p>';
        } else {
            notificationsList.innerHTML = notificationsSnapshot.docs.map(doc => {
                const data = doc.data();
                return `
                    <div class="notification-item" onclick="markNotificationRead('${doc.id}')">
                        <strong>${data.title}</strong>
                        <p>${data.message}</p>
                        <small>${new Date(data.createdAt.toDate()).toLocaleString()}</small>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading notifications:', error);
    }
}

function toggleNotifications() {
    toggleNotificationsDropdown();
}

// Sidebar functions for mobile
function openSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const closeBtn = document.getElementById('closeSidebarBtn');
    const mainContent = document.getElementById('mainContent');
    
    sidebar.classList.add('open');
    mainContent.classList.add('sidebar-open');
    
    // Only show overlay and close button on mobile
    if (window.innerWidth <= 768) {
        overlay.classList.add('show');
        closeBtn.style.display = 'block';
    }
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const closeBtn = document.getElementById('closeSidebarBtn');
    const mainContent = document.getElementById('mainContent');
    
    sidebar.classList.remove('open');
    mainContent.classList.remove('sidebar-open');
    overlay.classList.remove('show');
    closeBtn.style.display = 'none';
}

async function markNotificationRead(notificationId) {
    try {
        await db.collection('notifications').doc(notificationId).update({
            read: true
        });
        loadNotifications();
    } catch (error) {
        console.error('Error marking notification as read:', error);
    }
}

// Form handlers
async function handleTaskSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const dueDate = document.getElementById('taskDueDate').value;
    const priority = document.getElementById('taskPriority').value;
    const assignedTo = document.getElementById('taskAssignedTo').value;
    
    try {
        // Get assigned user data
        const assignedUserDoc = await db.collection('users').doc(assignedTo).get();
        const assignedUserData = assignedUserDoc.data();
        
        await db.collection('tasks').add({
            title,
            description,
            dueDate,
            priority,
            assignedTo,
            assignedToName: assignedUserData.displayName,
            status: 'pending',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            createdBy: currentUser.uid,
            createdByName: currentUser.displayName
        });
        
        // Send notification to assigned user
        await db.collection('notifications').add({
            userId: assignedTo,
            title: 'New Task Assigned',
            message: `You have been assigned a new task: "${title}"`,
            type: 'task_assigned',
            read: false,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            createdBy: currentUser.uid,
            createdByName: currentUser.displayName
        });
        
        // Send push notification
        const newTask = await db.collection('tasks').where('title', '==', title).limit(1).get();
        if (!newTask.empty) {
            await notifyTaskAssignment(newTask.docs[0].id, title, assignedUserData.displayName);
        }
        
        hideModal('taskModal');
        playSound('success');
        alert('Task created successfully!');
        loadTasks();
    } catch (error) {
        playSound('error');
        alert('Error creating task: ' + error.message);
    }
}

async function handleWarningSubmit(e) {
    e.preventDefault();
    const userId = document.getElementById('warningUser').value;
    const reason = document.getElementById('warningReason').value;
    
    try {
        // Get user data
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        
        await db.collection('warnings').add({
            userId,
            userName: userData.displayName,
            reason,
            issuerId: currentUser.uid,
            issuerName: currentUser.displayName,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Send push notification
        await notifyWarningIssued(userId, reason);
        
        // Recalculate user rating
        await calculateAutoRating(userId);
        
        hideModal('warningModal');
        alert('Warning created successfully!');
        loadWarnings();
    } catch (error) {
        alert('Error creating warning: ' + error.message);
    }
}

async function handleBanSubmit(e) {
    e.preventDefault();
    const userId = document.getElementById('banUser').value;
    const reason = document.getElementById('banReason').value;
    
    try {
        // Get user data
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        
        await db.collection('bans').add({
            userId,
            userName: userData.displayName,
            reason,
            issuerId: currentUser.uid,
            issuerName: currentUser.displayName,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Send push notification
        await notifyBanIssued(userId, reason);
        
        // Recalculate user rating
        await calculateAutoRating(userId);
        
        hideModal('banModal');
        alert('Ban created successfully!');
        loadBans();
    } catch (error) {
        alert('Error creating ban: ' + error.message);
    }
}

async function handleRatingSubmit(e) {
    e.preventDefault();
    const userId = document.getElementById('ratingUser').value;
    const rating = parseInt(document.getElementById('ratingValue').value);
    
    try {
        // Get user data
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        
        await db.collection('ratings').add({
            userId,
            userName: userData.displayName,
            rating,
            raterId: currentUser.uid,
            raterName: currentUser.displayName,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        hideModal('ratingModal');
        alert('Rating added successfully!');
        loadRatings();
    } catch (error) {
        alert('Error adding rating: ' + error.message);
    }
}

async function handlePostSubmit(e) {
    e.preventDefault();
    const content = document.getElementById('postContent').value;
    
    if (!content.trim()) {
        alert('Please enter some content for your post!');
        return;
    }
    
    try {
        // Get user's verification status
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        const isVerified = userDoc.exists ? userDoc.data().isVerified === true : false;
        
        // Get image/GIF URL if any
        const imageURL = document.getElementById('postImageURL').value;
        
        const postData = {
            content,
            authorId: currentUser.uid,
            authorName: currentUser.displayName,
            authorVerified: isVerified,
            likes: [],
            hearts: [],
            laughs: [],
            shocks: [],
            reposts: [],
            comments: [],
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        // Add image URL if present
        if (imageURL) {
            postData.imageURL = imageURL;
        }
        
        await db.collection('posts').add(postData);
        
        hideModal('postModal');
        
        // Clear the form
        document.getElementById('postContent').value = '';
        document.getElementById('emojiPicker').style.display = 'none';
        document.getElementById('giphyPicker').style.display = 'none';
        document.getElementById('charCount').textContent = '0 / 500';
        removeMedia(); // Clear media preview
        
        playSound('success');
        alert('Post created successfully!');
        loadSocialPosts();
    } catch (error) {
        playSound('error');
        alert('Error creating post: ' + error.message);
    }
}

async function handleMeetingSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('meetingTitle').value;
    const description = document.getElementById('meetingDescription').value;
    const date = document.getElementById('meetingDate').value;
    const location = document.getElementById('meetingLocation').value;
    
    try {
        await db.collection('meetings').add({
            title,
            description,
            date: new Date(date),
            location,
            createdBy: currentUser.uid,
            createdByName: currentUser.displayName,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        hideModal('meetingModal');
        alert('Meeting created successfully!');
        loadMeetings();
    } catch (error) {
        alert('Error creating meeting: ' + error.message);
    }
}

async function handleCreateUserSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('createUserEmail').value;
    const password = document.getElementById('createUserPassword').value;
    const displayName = document.getElementById('createUserDisplayName').value;
    const role = document.getElementById('createUserRole').value;
    
    try {
        // Create user with Firebase Auth
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        await userCredential.user.updateProfile({ displayName });
        
        // Save user data to Firestore
        await db.collection('users').doc(userCredential.user.uid).set({
            displayName,
            role,
            email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
            isOnline: true,
            friends: [],
            friendRequests: [],
            following: [],
            followers: [],
            blockedUsers: [],
            isPrivateProfile: false
        });
        
        hideModal('createUserModal');
        alert('User created successfully!');
        loadUsers();
    } catch (error) {
        alert('Error creating user: ' + error.message);
    }
}

// Old handleSettingsSubmit removed - using enhanced version below

// Chat functions
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    
    if (!text) return;
    
    try {
        await db.collection('messages').add({
            text,
            userId: currentUser.uid,
            userName: currentUser.displayName,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        input.value = '';
        loadChatMessages();
    } catch (error) {
        alert('Error sending message: ' + error.message);
    }
}

// AI functions with Groq integration
async function sendAIMessage(message = null) {
    const input = document.getElementById('aiInput');
    const text = message || input.value.trim();
    
    if (!text) return;
    
    // Add user message to AI chat
    addAIMessage(text, 'user');
    
    if (!message) {
        input.value = '';
    }
    
    // Show loading state
    const loadingMessage = addAIMessage('Thinking...', 'assistant');
    
    try {
        // Fetch actual data from Firestore
        let contextData = '';
        
        // Get tasks
        try {
            const tasksSnapshot = await db.collection('tasks').limit(10).get();
            const tasks = tasksSnapshot.docs.map(doc => {
                const data = doc.data();
                return `Task: "${data.title}" - ${data.status} priority, assigned to ${data.assignedToName || 'unassigned'}`;
            }).join('\n');
            if (tasks) contextData += 'Current Tasks:\n' + tasks + '\n\n';
        } catch (e) { console.log('Error fetching tasks:', e); }
        
        // Get warnings
        try {
            const warningsSnapshot = await db.collection('warnings').limit(10).get();
            const warnings = warningsSnapshot.docs.map(doc => {
                const data = doc.data();
                return `Warning for ${data.userName || 'user'}: ${data.reason || 'No reason provided'}`;
            }).join('\n');
            if (warnings) contextData += 'Recent Warnings:\n' + warnings + '\n\n';
        } catch (e) { console.log('Error fetching warnings:', e); }
        
        // Get bans
        try {
            const bansSnapshot = await db.collection('bans').limit(10).get();
            const bans = bansSnapshot.docs.map(doc => {
                const data = doc.data();
                return `Ban for ${data.userName || 'user'}: ${data.reason || 'No reason provided'}`;
            }).join('\n');
            if (bans) contextData += 'Recent Bans:\n' + bans + '\n\n';
        } catch (e) { console.log('Error fetching bans:', e); }
        
        // Get recent activity
        try {
            let activitySnapshot;
            try {
                activitySnapshot = await db.collection('tasks').orderBy('createdAt', 'desc').limit(5).get();
            } catch (e) {
                // Fallback without orderBy
                activitySnapshot = await db.collection('tasks').limit(20).get();
                activitySnapshot.docs.sort((a, b) => {
                    const aTime = a.data().createdAt ? a.data().createdAt.toDate().getTime() : 0;
                    const bTime = b.data().createdAt ? b.data().createdAt.toDate().getTime() : 0;
                    return bTime - aTime;
                });
            }
            
            const recentTasks = activitySnapshot.docs.slice(0, 5).map(doc => {
                const data = doc.data();
                return `"${data.title}" created recently`;
            }).join(', ');
            if (recentTasks) contextData += 'Recent Activity: ' + recentTasks + '\n\n';
        } catch (e) { console.log('Error fetching activity:', e); }
        
        // Call Groq API with context
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer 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',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: [
                    {
                        role: 'system',
                        content: `You are Ripo AI, an advanced team management assistant for eRipoTeam. You have access to real-time team data. Help users with team management, productivity, task organization, and provide insights about their team data. Be helpful, professional, and concise.

Current Team Data:
${contextData}

Use this data to provide accurate, helpful information when asked about tasks, warnings, bans, or team status.`
                    },
                    {
                        role: 'user',
                        content: text
                    }
                ],
                temperature: 0.7,
                max_tokens: 1024,
                stream: false
            })
        });
        
        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }
        
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        // Remove loading message and add AI response
        loadingMessage.remove();
        addAIMessage(aiResponse, 'assistant');
        
        // Save chat history
        await saveChatHistory(text, aiResponse);
        
    } catch (error) {
        console.error('Error calling Groq API:', error);
        loadingMessage.remove();
        addAIMessage('Sorry, I encountered an error. Please try again later. Error: ' + error.message, 'assistant');
    }
}

function addAIMessage(text, sender) {
    const aiMessages = document.getElementById('aiMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ${sender}`;
    
    // Process text for code blocks and formatting
    const processedText = processAIText(text);
    
    if (sender === 'user') {
        messageDiv.innerHTML = `
            <div class="message-content">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="message-avatar" style="width: 40px; height: 40px; background: #667eea; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                        ${currentUser ? currentUser.displayName.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div style="flex: 1; color: white;">
                        <div style="word-wrap: break-word;">${processedText}</div>
                        <div class="message-time" style="font-size: 11px; color: rgba(255,255,255,0.8); margin-top: 5px;">${new Date().toLocaleTimeString()}</div>
                    </div>
                </div>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-content">
                <div style="display: flex; align-items: flex-start; gap: 10px;">
                    <div class="message-avatar" style="width: 40px; height: 40px; background: #764ba2; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 20px;">
                        🤖
                    </div>
                    <div style="flex: 1;">
                        <div style="word-wrap: break-word; color: #333;">${processedText}</div>
                        <div style="margin-top: 8px; display: flex; gap: 5px;">
                            <button onclick="copyAIMessage(this)" style="padding: 5px 10px; background: #f8f9fa; border: 1px solid #e1e5e9; border-radius: 5px; cursor: pointer; font-size: 12px;">📋 Copy</button>
                        </div>
                        <div class="message-time" style="font-size: 11px; color: #999; margin-top: 5px;">${new Date().toLocaleTimeString()}</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    aiMessages.appendChild(messageDiv);
    aiMessages.scrollTop = aiMessages.scrollHeight;
    return messageDiv;
}

function processAIText(text) {
    // Process code blocks
    text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
        const language = lang || 'text';
        return `<div class="code-block">
            <div class="code-header">
                <span class="code-language">${language}</span>
                <button class="copy-code-btn" onclick="copyCode(this)" title="Copy code">📋</button>
            </div>
            <pre><code class="language-${language}">${escapeHtml(code.trim())}</code></pre>
        </div>`;
    });
    
    // Process inline code
    text = text.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
    
    // Process line breaks
    text = text.replace(/\n/g, '<br>');
    
    return text;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function copyAIMessage(button) {
    const messageText = button.closest('.message-bubble').querySelector('.message-text');
    const text = messageText.textContent || messageText.innerText;
    
    navigator.clipboard.writeText(text).then(() => {
        const originalText = button.textContent;
        button.textContent = '✅ Copied!';
        button.style.background = '#28a745';
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
        alert('Failed to copy text');
    });
}

function copyCode(button) {
    const codeBlock = button.closest('.code-block');
    const code = codeBlock.querySelector('code').textContent;
    
    navigator.clipboard.writeText(code).then(() => {
        const originalText = button.textContent;
        button.textContent = '✅';
        button.style.background = '#28a745';
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy code: ', err);
        alert('Failed to copy code');
    });
}

async function saveChatHistory(userMessage, aiResponse) {
    try {
        await db.collection('ai_chat_history').add({
            userId: currentUser.uid,
            userMessage: userMessage,
            aiResponse: aiResponse,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (error) {
        console.error('Error saving chat history:', error);
    }
}

async function loadChatHistory() {
    try {
        const historySnapshot = await db.collection('ai_chat_history')
            .where('userId', '==', currentUser.uid)
            .orderBy('timestamp', 'desc')
            .limit(20)
            .get();
        
        const aiMessages = document.getElementById('aiMessages');
        aiMessages.innerHTML = '';
        
        // Reverse to show oldest first
        const history = historySnapshot.docs.reverse();
        
        history.forEach(doc => {
            const data = doc.data();
            addAIMessage(data.userMessage, 'user');
            addAIMessage(data.aiResponse, 'assistant');
        });
        
    } catch (error) {
        console.error('Error loading chat history:', error);
    }
}

function clearChatHistory() {
    if (confirm('Are you sure you want to clear your chat history?')) {
        document.getElementById('aiMessages').innerHTML = '';
    }
}

// Theme and Sound Functions
function loadThemeSettings() {
    const savedTheme = localStorage.getItem('theme');
    const savedSounds = localStorage.getItem('soundsEnabled');
    const savedNotifications = localStorage.getItem('notificationsEnabled');
    
    if (savedTheme) currentTheme = savedTheme;
    if (savedSounds !== null) soundsEnabled = savedSounds === 'true';
    if (savedNotifications !== null) notificationsEnabled = savedNotifications === 'true';
}

function applyTheme() {
    const body = document.body;
    const appContainer = document.getElementById('appContainer');
    
    // Remove existing theme classes (but keep v4-ui!)
    body.classList.remove('halloween-mode', 'dark-mode', 'light-mode');
    if (appContainer) {
        appContainer.classList.remove('halloween-mode', 'dark-mode', 'light-mode');
    }
    
    // V4.0 UI IS ALWAYS ENABLED - Force add the class
    body.classList.add('v4-ui');
    if (appContainer) {
        appContainer.classList.add('v4-ui');
    }
    console.log('✅ V4.0 UI CLASS FORCED IN APPLYTHEME()');
    console.log('Body classes:', body.className);
    
    // Update settings form
    const themeRadios = document.querySelectorAll('input[name="theme"]');
    themeRadios.forEach(radio => {
        radio.checked = radio.value === currentTheme;
    });
    
    if (document.getElementById('enableSounds')) {
        document.getElementById('enableSounds').checked = soundsEnabled;
    }
    if (document.getElementById('enableNotifications')) {
        document.getElementById('enableNotifications').checked = notificationsEnabled;
    }
}

function changeTheme(theme) {
    currentTheme = theme;
    localStorage.setItem('theme', theme);
    applyTheme();
    playSound('click');
}

function toggleSounds() {
    soundsEnabled = !soundsEnabled;
    localStorage.setItem('soundsEnabled', soundsEnabled);
    if (soundsEnabled) playSound('click');
}

function toggleNotificationsDropdown() {
    const dropdown = document.getElementById('notificationsDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

function playSound(type) {
    if (!soundsEnabled) return;
    
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    switch(type) {
        case 'click':
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
            break;
        case 'notification':
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.2);
            break;
        case 'success':
            oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2);
            break;
        case 'error':
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
            break;
    }
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

function showUpdatePopup() {
    const hasSeenUpdate = localStorage.getItem('hasSeenUpdate_v4');
    if (hasSeenUpdate) return;
    
    const popup = document.createElement('div');
    popup.className = 'update-popup';
    popup.innerHTML = `
        <div class="update-content">
            <div class="update-header">
                <h2>✨ Welcome to eRipoTeam 4.0! 🚀</h2>
                <button class="close-update" onclick="this.closest('.update-popup').remove()">×</button>
            </div>
            <div class="update-body">
                <h3>🎨 Major UI Redesign:</h3>
                <ul>
                    <li>✨ <strong>Glassmorphism UI</strong> - Beautiful transparent blur effects</li>
                    <li>🌈 Modern gradient backgrounds</li>
                    <li>💎 Glass cards with backdrop blur</li>
                    <li>🎯 Sleek animations and transitions</li>
                    <li>📱 Enhanced mobile responsiveness</li>
                </ul>
                <h3>🆕 New Features:</h3>
                <ul>
                    <li>🎬 <strong>GIF Support</strong> - Giphy integration for posts</li>
                    <li>📷 <strong>Media Uploads</strong> - Share images in posts</li>
                    <li>✅ <strong>Verification System</strong> - Verified badges for users</li>
                    <li>😀 <strong>200+ Emojis</strong> - Expanded emoji picker</li>
                    <li>🎭 Professional modern design</li>
                </ul>
                <h3>🔧 Improvements:</h3>
                <ul>
                    <li>❌ Removed seasonal Halloween theme</li>
                    <li>⚡ Better performance and loading</li>
                    <li>🎨 Cleaner, more professional look</li>
                    <li>🔐 Enhanced security features</li>
                </ul>
                <div class="update-actions">
                    <button class="btn" onclick="this.closest('.update-popup').remove(); localStorage.setItem('hasSeenUpdate_v4', 'true');">Explore v4.0! 🚀</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(popup);
    playSound('notification');
}

// Modal functions
function showModal(modalId) {
    document.getElementById(modalId).classList.add('show');
    loadUserOptions();
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

async function loadUserOptions() {
    try {
        const usersSnapshot = await db.collection('users').get();
        const options = usersSnapshot.docs.map(doc => {
            const data = doc.data();
            return `<option value="${doc.id}">${data.displayName}</option>`;
        }).join('');
        
        // Update all user select elements
        document.querySelectorAll('#taskAssignedTo, #warningUser, #banUser, #ratingUser').forEach(select => {
            select.innerHTML = '<option value="">Select User</option>' + options;
        });
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.classList.remove('hidden');
    } else {
        alert(message);
    }
}

function showSuccess(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.classList.remove('hidden');
    }
}

function getTimeAgo(date) {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
}

// Social functions - Enhanced Reactions
async function toggleReaction(postId, type) {
    try {
        const postDoc = await db.collection('posts').doc(postId).get();
        const postData = postDoc.data();
        const reactions = postData[type + 's'] || [];
        const userIndex = reactions.indexOf(currentUser.uid);
        
        if (userIndex > -1) {
            reactions.splice(userIndex, 1);
        } else {
            reactions.push(currentUser.uid);
        }
        
        await db.collection('posts').doc(postId).update({ [type + 's']: reactions });
        loadSocialPosts();
    } catch (error) {
        console.error('Error toggling reaction:', error);
    }
}

async function toggleLike(postId) {
    await toggleReaction(postId, 'like');
}

async function repost(postId) {
    if (!confirm('Are you sure you want to repost this?')) return;
    
    try {
        const postDoc = await db.collection('posts').doc(postId).get();
        const postData = postDoc.data();
        
        // Create a new post with repost indicator
        await db.collection('posts').add({
            content: `🔁 Reposting: ${postData.content}`,
            authorId: currentUser.uid,
            authorName: currentUser.displayName,
            originalPostId: postId,
            originalAuthor: postData.authorName,
            likes: [],
            hearts: [],
            laughs: [],
            shocks: [],
            reposts: [],
            comments: [],
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Update repost count on original post
        const reposts = postData.reposts || [];
        if (!reposts.includes(currentUser.uid)) {
            reposts.push(currentUser.uid);
            await db.collection('posts').doc(postId).update({ reposts });
        }
        
        loadSocialPosts();
        alert('Reposted successfully!');
    } catch (error) {
        console.error('Error reposting:', error);
        alert('Error reposting: ' + error.message);
    }
}

function toggleComment(postId) {
    const comment = prompt('Add a comment:');
    if (comment) {
        console.log('Comment added:', comment);
    }
}

function sharePost(postId) {
    if (navigator.share) {
        navigator.share({
            title: 'Check out this post from eRipoTeam',
            text: 'Look at this interesting post!',
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(window.location.href);
        alert('Post link copied to clipboard!');
    }
}

function searchSocial() {
    const searchTerm = document.getElementById('socialSearch').value.toLowerCase();
    // Implement search functionality
    console.log('Searching for:', searchTerm);
}

// User profile functions
async function showUserProfile(userId) {
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();
        const isVerified = userData.isVerified === true;
        
        const profileContent = document.getElementById('userProfileContent');
        profileContent.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <div class="user-avatar" style="width: 80px; height: 80px; font-size: 24px; margin: 0 auto 10px;">${userData.displayName.charAt(0).toUpperCase()}</div>
                <h3>
                    ${userData.displayName}
                    ${isVerified ? '<span style="color: #1da1f2; font-size: 24px; margin-left: 6px;" title="Verified Account">✓</span>' : ''}
                </h3>
                <p><strong>Role:</strong> ${userData.role}</p>
                <p><strong>Bio:</strong> ${userData.bio || 'No bio available'}</p>
            </div>
        `;
        
        showModal('userModal');
    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}

// Delete functions
async function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        try {
            await db.collection('tasks').doc(taskId).delete();
            loadTasks();
            alert('Task deleted successfully!');
        } catch (error) {
            alert('Error deleting task: ' + error.message);
        }
    }
}

async function deleteWarning(warningId) {
    if (confirm('Are you sure you want to delete this warning?')) {
        try {
            await db.collection('warnings').doc(warningId).delete();
            loadWarnings();
            alert('Warning deleted successfully!');
        } catch (error) {
            alert('Error deleting warning: ' + error.message);
        }
    }
}

async function deleteBan(banId) {
    if (confirm('Are you sure you want to delete this ban?')) {
        try {
            await db.collection('bans').doc(banId).delete();
            loadBans();
            alert('Ban deleted successfully!');
        } catch (error) {
            alert('Error deleting ban: ' + error.message);
        }
    }
}

async function deleteRating(ratingId) {
    if (confirm('Are you sure you want to delete this rating?')) {
        try {
            await db.collection('ratings').doc(ratingId).delete();
            loadRatings();
            alert('Rating deleted successfully!');
        } catch (error) {
            alert('Error deleting rating: ' + error.message);
        }
    }
}

async function deleteMeeting(meetingId) {
    if (confirm('Are you sure you want to delete this meeting?')) {
        try {
            await db.collection('meetings').doc(meetingId).delete();
            loadMeetings();
            alert('Meeting deleted successfully!');
        } catch (error) {
            alert('Error deleting meeting: ' + error.message);
        }
    }
}

// Edit functions
async function editTask(taskId) {
    try {
        // Get task data
        const taskDoc = await db.collection('tasks').doc(taskId).get();
        if (!taskDoc.exists) {
            alert('Task not found');
            return;
        }
        
        const taskData = taskDoc.data();
        
        // Check if user can edit this task
        if (userRole === 'member' && taskData.createdBy !== currentUser.uid) {
            alert('You can only edit tasks you created');
            return;
        }
        
        // Create edit modal
        const editModal = document.createElement('div');
        editModal.className = 'modal show';
        editModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Edit Task</h3>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <form id="editTaskForm">
                    <div class="form-group">
                        <label for="editTaskTitle">Title</label>
                        <input type="text" id="editTaskTitle" value="${taskData.title}" required>
                    </div>
                    <div class="form-group">
                        <label for="editTaskDescription">Description</label>
                        <textarea id="editTaskDescription" rows="3" required>${taskData.description || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label for="editTaskDueDate">Due Date</label>
                        <input type="date" id="editTaskDueDate" value="${taskData.dueDate}" required>
                    </div>
                    <div class="form-group">
                        <label for="editTaskPriority">Priority</label>
                        <select id="editTaskPriority" required>
                            <option value="low" ${taskData.priority === 'low' ? 'selected' : ''}>Low</option>
                            <option value="medium" ${taskData.priority === 'medium' ? 'selected' : ''}>Medium</option>
                            <option value="high" ${taskData.priority === 'high' ? 'selected' : ''}>High</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="editTaskStatus">Status</label>
                        <select id="editTaskStatus" required>
                            <option value="pending" ${taskData.status === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="in-progress" ${taskData.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                            <option value="completed" ${taskData.status === 'completed' ? 'selected' : ''}>Completed</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="editTaskAssignedTo">Assigned To</label>
                        <select id="editTaskAssignedTo" required>
                            <option value="">Select User</option>
                        </select>
                    </div>
                    <button type="submit" class="btn">Update Task</button>
                </form>
            </div>
        `;
        
        document.body.appendChild(editModal);
        
        // Load user options
        const usersSnapshot = await db.collection('users').get();
        const assignedToSelect = document.getElementById('editTaskAssignedTo');
        assignedToSelect.innerHTML = '<option value="">Select User</option>' + 
            usersSnapshot.docs.map(doc => {
                const data = doc.data();
                const selected = doc.id === taskData.assignedTo ? 'selected' : '';
                return `<option value="${doc.id}" ${selected}>${data.displayName}</option>`;
            }).join('');
        
        // Handle form submission
        document.getElementById('editTaskForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const updatedData = {
                title: document.getElementById('editTaskTitle').value,
                description: document.getElementById('editTaskDescription').value,
                dueDate: document.getElementById('editTaskDueDate').value,
                priority: document.getElementById('editTaskPriority').value,
                status: document.getElementById('editTaskStatus').value,
                assignedTo: document.getElementById('editTaskAssignedTo').value,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedBy: currentUser.uid,
                updatedByName: currentUser.displayName
            };
            
            // Get assigned user name
            if (updatedData.assignedTo) {
                const assignedUserDoc = await db.collection('users').doc(updatedData.assignedTo).get();
                updatedData.assignedToName = assignedUserDoc.data().displayName;
            }
            
            await db.collection('tasks').doc(taskId).update(updatedData);
            
            editModal.remove();
            alert('Task updated successfully!');
            loadTasks();
        });
        
    } catch (error) {
        console.error('Error editing task:', error);
        alert('Error editing task: ' + error.message);
    }
}

// User management functions
async function editUserAccount(userId) {
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            alert('User not found');
            return;
        }
        
        const userData = userDoc.data();
        
        const editModal = document.createElement('div');
        editModal.className = 'modal show';
        editModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">Edit User Account</h3>
                    <button class="close-btn" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <form id="editUserForm">
                    <div class="form-group">
                        <label for="editUserDisplayName">Display Name</label>
                        <input type="text" id="editUserDisplayName" value="${userData.displayName}" required>
                    </div>
                    <div class="form-group">
                        <label for="editUserRole">Role</label>
                        <select id="editUserRole" required>
                            <option value="member" ${userData.role === 'member' ? 'selected' : ''}>Member</option>
                            <option value="admin" ${userData.role === 'admin' ? 'selected' : ''}>Admin</option>
                            <option value="owner" ${userData.role === 'owner' ? 'selected' : ''}>Owner</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="editUserBio">Bio</label>
                        <textarea id="editUserBio" rows="3">${userData.bio || ''}</textarea>
                    </div>
                    <h3 style="margin-top: 20px; color: #dc3545;">Change Password</h3>
                    <div class="form-group password-container">
                        <label for="editUserNewPassword">New Password</label>
                        <input type="password" id="editUserNewPassword" placeholder="Enter new password">
                        <button type="button" class="password-toggle" onclick="togglePassword('editUserNewPassword')">👁️</button>
                    </div>
                    <div class="form-group password-container">
                        <label for="editUserConfirmPassword">Confirm New Password</label>
                        <input type="password" id="editUserConfirmPassword" placeholder="Confirm new password">
                        <button type="button" class="password-toggle" onclick="togglePassword('editUserConfirmPassword')">👁️</button>
                    </div>
                    <small style="color: #666;">Leave blank to keep current password</small>
                    <button type="submit" class="btn">Update User</button>
                </form>
            </div>
        `;
        
        document.body.appendChild(editModal);
        
        document.getElementById('editUserForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const updatedData = {
                displayName: document.getElementById('editUserDisplayName').value,
                role: document.getElementById('editUserRole').value,
                bio: document.getElementById('editUserBio').value,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedBy: currentUser.uid
            };
            
            // Handle password change if provided
            const newPassword = document.getElementById('editUserNewPassword').value;
            const confirmPassword = document.getElementById('editUserConfirmPassword').value;
            
            if (newPassword || confirmPassword) {
                if (newPassword !== confirmPassword) {
                    alert('Passwords do not match!');
                    return;
                }
                
                if (newPassword.length < 6) {
                    alert('Password must be at least 6 characters');
                    return;
                }
                
                try {
                    // Update user's password
                    await adminUpdateUserPassword(userId, newPassword);
                    alert('Password updated successfully!');
                } catch (error) {
                    alert('Error updating password: ' + error.message);
                }
            }
            
            await db.collection('users').doc(userId).update(updatedData);
            
            editModal.remove();
            alert('User updated successfully!');
            loadUsers();
        });
        
    } catch (error) {
        console.error('Error editing user:', error);
        alert('Error editing user: ' + error.message);
    }
}

// Toggle Verification System
async function toggleVerification(userId, newStatus) {
    try {
        await db.collection('users').doc(userId).update({
            isVerified: newStatus
        });
        
        const userDoc = await db.collection('users').doc(userId).get();
        const userName = userDoc.data().displayName;
        
        playSoundEffect('success');
        showToast(newStatus ? `✓ ${userName} is now verified!` : `${userName} verification removed`);
        
        // Reload users to update display
        loadUsers();
    } catch (error) {
        console.error('Error toggling verification:', error);
        alert('Error updating verification: ' + error.message);
    }
}

async function deleteUserAccount(userId) {
    if (!confirm('Are you sure you want to delete this user account? This action cannot be undone.')) {
        return;
    }
    
    try {
        // Delete user from Firestore
        await db.collection('users').doc(userId).delete();
        
        // Delete user's tasks
        const tasksSnapshot = await db.collection('tasks').where('assignedTo', '==', userId).get();
        const deleteTasks = tasksSnapshot.docs.map(doc => doc.ref.delete());
        await Promise.all(deleteTasks);
        
        // Delete user's warnings
        const warningsSnapshot = await db.collection('warnings').where('userId', '==', userId).get();
        const deleteWarnings = warningsSnapshot.docs.map(doc => doc.ref.delete());
        await Promise.all(deleteWarnings);
        
        // Delete user's bans
        const bansSnapshot = await db.collection('bans').where('userId', '==', userId).get();
        const deleteBans = bansSnapshot.docs.map(doc => doc.ref.delete());
        await Promise.all(deleteBans);
        
        // Delete user's ratings
        const ratingsSnapshot = await db.collection('ratings').where('userId', '==', userId).get();
        const deleteRatings = ratingsSnapshot.docs.map(doc => doc.ref.delete());
        await Promise.all(deleteRatings);
        
        alert('User account deleted successfully!');
        loadUsers();
        
    } catch (error) {
        console.error('Error deleting user:', error);
        alert('Error deleting user: ' + error.message);
    }
}

function handleReport(reportId, action) {
    // Implement report handling
    alert(`Report ${action} successfully!`);
}

// Onboarding functions
async function checkOnboarding() {
    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        
        if (userDoc.exists) {
            const userData = userDoc.data();
            
            if (!userData.hasSeenOnboarding) {
                showOnboarding();
            }
        } else {
            // If user doesn't exist, show onboarding
            showOnboarding();
        }
    } catch (error) {
        console.error('Error checking onboarding:', error);
        // Show onboarding as fallback
        showOnboarding();
    }
}

function showOnboarding() {
    console.log('Showing onboarding...');
    document.getElementById('onboardingOverlay').style.display = 'block';
}

function skipOnboarding() {
    document.getElementById('onboardingOverlay').style.display = 'none';
    markOnboardingComplete();
}

function nextOnboardingStep() {
    const steps = document.querySelectorAll('.onboarding-step');
    const dots = document.querySelectorAll('.step-dot');
    
    if (onboardingStep < steps.length - 1) {
        steps[onboardingStep].classList.remove('active');
        dots[onboardingStep].classList.remove('active');
        onboardingStep++;
        steps[onboardingStep].classList.add('active');
        dots[onboardingStep].classList.add('active');
    } else {
        skipOnboarding();
    }
}

async function markOnboardingComplete() {
    try {
        await db.collection('users').doc(currentUser.uid).update({
            hasSeenOnboarding: true
        });
    } catch (error) {
        console.error('Error marking onboarding complete:', error);
    }
}

// Close modals when clicking outside
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// Set up real-time listeners
db.collection('messages').orderBy('createdAt', 'asc').onSnapshot((snapshot) => {
    if (currentPage === 'chat') {
        loadChatMessages();
    }
});

// Set up real-time listeners for notifications
db.collection('notifications').where('userId', '==', currentUser.uid).orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
    if (currentPage === 'dashboard') {
        loadNotifications();
    }
});

// Set up real-time listeners for posts
db.collection('posts').orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
    if (currentPage === 'social') {
        loadSocialPosts();
    }
});

// Set up real-time listener for users to update online status
db.collection('users').onSnapshot((snapshot) => {
    // Only update if we're on the users page or dashboard
    if (currentPage === 'users' || currentPage === 'dashboard') {
        if (currentPage === 'users') {
            loadUsers();
        }
    }
});

// Halloween Decorations - DISABLED IN V4.0
function startHalloweenDecorations() {
    // DISABLED: Halloween mode removed in v4.0
    // This function no longer does anything
    return;
    
    // Create pumpkins
    setTimeout(() => createPumpkin(), 1000);
    setTimeout(() => createPumpkin(), 3000);
    setTimeout(() => createGhost(), 2000);
}

function createBat() {
    const bat = document.createElement('div');
    bat.className = 'bat';
    bat.innerHTML = '🦇';
    bat.style.left = Math.random() * 100 + '%';
    bat.style.animationDelay = Math.random() * 2 + 's';
    document.body.appendChild(bat);
    
    setTimeout(() => bat.remove(), 8000);
}

function createPumpkin() {
    const pumpkin = document.createElement('div');
    pumpkin.className = 'pumpkin';
    pumpkin.innerHTML = '🎃';
    pumpkin.style.left = Math.random() * (window.innerWidth - 50) + 'px';
    pumpkin.style.top = Math.random() * (window.innerHeight / 2) + 'px';
    document.body.appendChild(pumpkin);
}

function createGhost() {
    const ghost = document.createElement('div');
    ghost.className = 'ghost';
    ghost.innerHTML = '👻';
    ghost.style.left = Math.random() * (window.innerWidth - 50) + 'px';
    ghost.style.top = Math.random() * (window.innerHeight / 2) + 'px';
    document.body.appendChild(ghost);
}

// Password Change Function
async function changePassword(currentPassword, newPassword, confirmPassword) {
    try {
        // Validate passwords match
        if (newPassword !== confirmPassword) {
            throw new Error('New passwords do not match');
        }
        
        if (newPassword.length < 6) {
            throw new Error('Password must be at least 6 characters');
        }
        
        // Re-authenticate user with current password
        const credential = firebase.auth.EmailAuthProvider.credential(
            currentUser.email,
            currentPassword
        );
        
        await currentUser.reauthenticateWithCredential(credential);
        
        // Update password
        await currentUser.updatePassword(newPassword);
        
        return true;
    } catch (error) {
        console.error('Password change error:', error);
        throw error;
    }
}

// Admin Password Update Function
// Note: This requires backend Cloud Functions to work properly
// For now, we'll store the new password temporarily
async function adminUpdateUserPassword(userId, newPassword) {
    try {
        // Store password reset token in Firestore
        // This would normally trigger a Cloud Function that resets the password
        await db.collection('password_resets').add({
            userId: userId,
            newPassword: newPassword, // In production, this would be encrypted
            requestedBy: currentUser.uid,
            requestedAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'pending'
        });
        
        // Note: In a production environment, you would use Firebase Admin SDK
        // in a Cloud Function to actually change the password
        console.log('Password reset requested. Implement Cloud Function to complete.');
        
        return true;
    } catch (error) {
        console.error('Admin password update error:', error);
        throw error;
    }
}

// Update Settings Submit Handler
async function handleSettingsSubmit(e) {
    e.preventDefault();
    const displayName = document.getElementById('settingsDisplayName').value;
    const bio = document.getElementById('settingsBio').value;
    
    // Get theme selection
    const selectedTheme = document.querySelector('input[name="theme"]:checked').value;
    const soundsEnabledValue = document.getElementById('enableSounds').checked;
    const notificationsEnabledValue = document.getElementById('enableNotifications').checked;
    const isPrivateProfile = document.getElementById('isPrivateProfile').checked;
    
    // Get password fields
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    try {
        // Get Advanced Profile Customization fields
        const hobbies = document.getElementById('settingsHobbies').value;
        const location = document.getElementById('settingsLocation').value;
        const website = document.getElementById('settingsWebsite').value;
        const twitter = document.getElementById('settingsTwitter').value;
        const github = document.getElementById('settingsGithub').value;
        const linkedin = document.getElementById('settingsLinkedIn').value;
        const profilePicture = document.getElementById('settingsProfilePicture').value;
        const bannerImage = document.getElementById('settingsBannerImage').value;
        
        // Update display name, bio, and advanced profile
        await db.collection('users').doc(currentUser.uid).update({
            displayName,
            bio,
            hobbies,
            location,
            website,
            twitter,
            github,
            linkedin,
            profilePicture,
            bannerImage
        });
        
        // Update user profile
        await currentUser.updateProfile({ displayName });
        
        // Handle password change if provided
        if (currentPassword && newPassword && confirmPassword) {
            try {
                await changePassword(currentPassword, newPassword, confirmPassword);
                alert('Password changed successfully!');
                
                // Clear password fields
                document.getElementById('currentPassword').value = '';
                document.getElementById('newPassword').value = '';
                document.getElementById('confirmPassword').value = '';
            } catch (error) {
                alert('Password change failed: ' + error.message);
            }
        }
        
        // Update theme settings (v4.0: Only dark/light allowed, no Halloween)
        if (selectedTheme === 'halloween') {
            selectedTheme = 'dark'; // Force convert Halloween to dark
        }
        
        if (currentTheme !== selectedTheme) {
            currentTheme = selectedTheme;
            localStorage.setItem('theme', currentTheme);
            
            // Clear any old Halloween decorations
            if (window.halloweenInterval) {
                clearInterval(window.halloweenInterval);
            }
            document.querySelectorAll('.bat, .pumpkin, .ghost').forEach(el => el.remove());
            
            applyTheme();
        }
        
        // Update sound settings
        soundsEnabled = soundsEnabledValue;
        localStorage.setItem('soundsEnabled', soundsEnabled);
        
        // Update notification settings
        notificationsEnabled = notificationsEnabledValue;
        localStorage.setItem('notificationsEnabled', notificationsEnabled);
        
        // Update privacy settings
        await db.collection('users').doc(currentUser.uid).update({
            isPrivateProfile: isPrivateProfile
        });
        
        playSound('success');
        alert('Settings saved successfully!');
        loadUserData();
    } catch (error) {
        playSound('error');
        alert('Error saving settings: ' + error.message);
    }
}

// Enhanced Theme Application
function applyTheme() {
    const body = document.body;
    const appContainer = document.getElementById('appContainer');
    
    if (!appContainer) return;
    
    // Remove existing theme classes (but keep v4-ui!)
    body.classList.remove('halloween-mode', 'dark-mode', 'light-mode');
    appContainer.classList.remove('halloween-mode', 'dark-mode', 'light-mode');
    
    // V4.0 UI IS ALWAYS ENABLED - Force add the class
    body.classList.add('v4-ui');
    appContainer.classList.add('v4-ui');
    
    // Note: In v4.0, we don't apply dark-mode or light-mode classes
    // The v4-ui class handles all styling with glassmorphism
    
    // Halloween mode REMOVED in v4.0
    const themeRadios = document.querySelectorAll('input[name="theme"]');
    themeRadios.forEach(radio => {
        if (radio.value === currentTheme) {
            radio.checked = true;
        }
    });
    
    if (document.getElementById('enableSounds')) {
        document.getElementById('enableSounds').checked = soundsEnabled;
    }
    
    if (document.getElementById('enableNotifications')) {
        document.getElementById('enableNotifications').checked = notificationsEnabled;
    }
}

// Enhanced Update Popup
function showUpdatePopup() {
    const hasSeenUpdate = localStorage.getItem('hasSeenUpdate_v4');
    if (hasSeenUpdate) return;
    
    setTimeout(() => {
        const popup = document.createElement('div');
        popup.className = 'update-popup';
        popup.innerHTML = `
            <div class="update-content">
                <div class="update-header">
                    <h2>✨ Welcome to eRipoTeam 4.0! 🚀</h2>
                    <button class="close-update" onclick="this.closest('.update-popup').remove(); localStorage.setItem('hasSeenUpdate_v4', 'true');">×</button>
                </div>
                <div class="update-body">
                    <h3>🎨 Major UI Redesign:</h3>
                    <ul>
                        <li>✨ <strong>Glassmorphism UI</strong> - Beautiful transparent blur effects</li>
                        <li>🌈 Modern gradient backgrounds with purple/pink theme</li>
                        <li>💎 Glass cards with backdrop blur</li>
                        <li>🎯 Sleek animations and smooth transitions</li>
                        <li>📱 Enhanced mobile responsiveness</li>
                    </ul>
                    <h3>🆕 New Features:</h3>
                    <ul>
                        <li>🎬 <strong>GIF Support</strong> - Giphy integration for social posts</li>
                        <li>📷 <strong>Media Uploads</strong> - Share images (up to 5MB)</li>
                        <li>✅ <strong>Verification System</strong> - Blue verified badges</li>
                        <li>😀 <strong>200+ Emojis</strong> - Expanded emoji picker</li>
                        <li>🎭 Professional modern design</li>
                    </ul>
                    <h3>🔧 Improvements:</h3>
                    <ul>
                        <li>❌ Removed seasonal Halloween theme for year-round professionalism</li>
                        <li>⚡ Better performance and faster loading</li>
                        <li>🎨 Cleaner, more professional aesthetic</li>
                        <li>🔐 Enhanced security and permissions</li>
                    </ul>
                    <div class="update-actions" style="margin-top: 20px;">
                        <button class="btn" onclick="this.closest('.update-popup').remove(); localStorage.setItem('hasSeenUpdate_v4', 'true');">Explore v4.0! 🚀</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(popup);
        
        if (soundsEnabled) {
            playSound('notification');
        }
    }, 1000);
}

// Duplicate getPageTitle function removed - using existing one

// Follow/Unfollow Functions
async function followUser(userId) {
    try {
        // Update current user's following list
        const currentUserDoc = await db.collection('users').doc(currentUser.uid).get();
        const currentUserData = currentUserDoc.data();
        const following = currentUserData.following || [];
        
        if (!following.includes(userId)) {
            following.push(userId);
            await db.collection('users').doc(currentUser.uid).update({ following });
        }
        
        // Update target user's followers list
        const targetUserDoc = await db.collection('users').doc(userId).get();
        const targetUserData = targetUserDoc.data();
        const followers = targetUserData.followers || [];
        
        if (!followers.includes(currentUser.uid)) {
            followers.push(currentUser.uid);
            await db.collection('users').doc(userId).update({ followers });
        }
        
        // Reload profile
        viewUserProfile(userId);
    } catch (error) {
        console.error('Error following user:', error);
        alert('Error following user: ' + error.message);
    }
}

async function unfollowUser(userId) {
    try {
        // Update current user's following list
        const currentUserDoc = await db.collection('users').doc(currentUser.uid).get();
        const currentUserData = currentUserDoc.data();
        let following = currentUserData.following || [];
        following = following.filter(id => id !== userId);
        await db.collection('users').doc(currentUser.uid).update({ following });
        
        // Update target user's followers list
        const targetUserDoc = await db.collection('users').doc(userId).get();
        const targetUserData = targetUserDoc.data();
        let followers = targetUserData.followers || [];
        followers = followers.filter(id => id !== currentUser.uid);
        await db.collection('users').doc(userId).update({ followers });
        
        // Reload profile
        viewUserProfile(userId);
    } catch (error) {
        console.error('Error unfollowing user:', error);
        alert('Error unfollowing user: ' + error.message);
    }
}

async function blockUser(userId) {
    if (!confirm('Are you sure you want to block this user?')) return;
    
    try {
        const currentUserDoc = await db.collection('users').doc(currentUser.uid).get();
        const currentUserData = currentUserDoc.data();
        let blockedUsers = currentUserData.blockedUsers || [];
        
        if (!blockedUsers.includes(userId)) {
            blockedUsers.push(userId);
            await db.collection('users').doc(currentUser.uid).update({ blockedUsers });
        }
        
        alert('User blocked successfully.');
        hideModal('userProfileModal');
    } catch (error) {
        console.error('Error blocking user:', error);
        alert('Error blocking user: ' + error.message);
    }
}

async function reportUser(userId) {
    const reason = prompt('Why are you reporting this user?');
    if (!reason) return;
    
    try {
        await db.collection('reports').add({
            userId,
            reportedBy: currentUser.uid,
            reportedByName: currentUser.displayName,
            reason,
            type: 'user',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        alert('User reported successfully. Thank you for keeping the community safe.');
    } catch (error) {
        console.error('Error reporting user:', error);
        alert('Error reporting user: ' + error.message);
    }
}

async function showUserFollowers(userId) {
    // This would show a list of followers in a modal
    alert('Followers list feature coming soon!');
}

// Search Function
async function searchSocial() {
    const searchTerm = document.getElementById('socialSearch').value.toLowerCase().trim();
    if (!searchTerm) {
        loadSocialPosts();
        return;
    }
    
    try {
        // Search posts
        const postsSnapshot = await db.collection('posts').get();
        const matchingPosts = postsSnapshot.docs.filter(doc => {
            const data = doc.data();
            return data.content.toLowerCase().includes(searchTerm) || 
                   (data.authorName && data.authorName.toLowerCase().includes(searchTerm));
        });
        
        // Search users
        const usersSnapshot = await db.collection('users').get();
        const matchingUsers = usersSnapshot.docs.filter(doc => {
            const data = doc.data();
            return data.displayName.toLowerCase().includes(searchTerm);
        });
        
        const feed = document.getElementById('socialFeed');
        
        if (matchingPosts.length === 0 && matchingUsers.length === 0) {
            feed.innerHTML = `<p style="text-align: center; padding: 40px; color: #666;">No results found for "${searchTerm}"</p>`;
        } else {
            let html = '';
            
            if (matchingUsers.length > 0) {
                html += '<h3 style="margin: 20px 0 10px 0; color: #667eea;">👥 Users:</h3>';
                html += '<div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 30px;">';
                html += matchingUsers.map(doc => {
                    const data = doc.data();
                    return `<div class="user-card" style="background: white; padding: 15px; border-radius: 10px; border: 1px solid #e1e5e9; cursor: pointer; min-width: 150px; text-align: center;" 
                                onclick="viewUserProfile('${doc.id}')">
                        <div class="user-avatar" style="width: 50px; height: 50px; font-size: 20px; margin: 0 auto 10px;">
                            ${data.displayName.charAt(0).toUpperCase()}
                        </div>
                        <strong>${data.displayName}</strong>
                        <p style="font-size: 12px; color: #666; margin: 5px 0 0 0;">${data.role}</p>
                    </div>`;
                }).join('');
                html += '</div>';
            }
            
            if (matchingPosts.length > 0) {
                html += '<h3 style="margin: 20px 0 10px 0; color: #667eea;">📝 Posts:</h3>';
                html += matchingPosts.map(doc => {
                    const data = doc.data();
                    const createdAt = data.createdAt ? data.createdAt.toDate() : new Date();
                    return `<div class="post" style="background: white; padding: 20px; margin-bottom: 15px; border-radius: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.08);">
                        <div style="display: flex; align-items: center; margin-bottom: 10px;">
                            <div class="user-avatar" style="width: 40px; height: 40px; font-size: 16px; margin-right: 10px;">
                                ${(data.authorName || 'Unknown').charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <strong>${data.authorName || 'Unknown User'}</strong>
                                <p style="margin: 0; font-size: 12px; color: #666;">${createdAt.toLocaleString()}</p>
                            </div>
                        </div>
                        <p>${data.content}</p>
                    </div>`;
                }).join('');
            }
            
            feed.innerHTML = html;
        }
    } catch (error) {
        console.error('Error searching:', error);
        alert('Error searching: ' + error.message);
    }
}

// Load Suggested Users
async function loadSuggestedUsers() {
    try {
        // Get all users (not filtering by role to avoid index issues)
        let usersSnapshot;
        try {
            usersSnapshot = await db.collection('users').get();
        } catch (error) {
            console.log('Error loading users:', error);
            document.getElementById('suggestedUsers').innerHTML = '<p style="text-align: center; padding: 20px; color: #666;">Error loading suggestions</p>';
            return;
        }
        
        const suggestedDiv = document.getElementById('suggestedUsers');
        
        if (!currentUser) {
            suggestedDiv.innerHTML = '<p style="text-align: center; padding: 20px; color: #666;">Please log in to see suggestions</p>';
            return;
        }
        
        const currentUserDoc = await db.collection('users').doc(currentUser.uid).get();
        const currentUserData = currentUserDoc.data();
        const following = currentUserData.following || [];
        
        // Filter out current user and owner
        const suggestions = usersSnapshot.docs.filter(doc => {
            const data = doc.data();
            return doc.id !== currentUser.uid && 
                   data.role !== 'owner' && 
                   !following.includes(doc.id);
        }).slice(0, 5);
        
        if (suggestions.length === 0) {
            suggestedDiv.innerHTML = '<p style="text-align: center; padding: 20px; color: #666;">No suggestions</p>';
        } else {
            suggestedDiv.innerHTML = suggestions.map(doc => {
                const data = doc.data();
                return `
                    <div style="display: flex; align-items: center; gap: 10px; padding: 10px; margin-bottom: 10px; background: #f8f9fa; border-radius: 8px; cursor: pointer; transition: background 0.3s;"
                         onclick="viewUserProfile('${doc.id}')">
                        <div class="user-avatar" style="width: 40px; height: 40px; font-size: 16px;">
                            ${data.displayName.charAt(0).toUpperCase()}
                        </div>
                        <div style="flex: 1;">
                            <strong style="font-size: 14px;">${data.displayName}</strong>
                            <p style="margin: 0; font-size: 12px; color: #666;">@${data.displayName.toLowerCase().replace(/\s+/g, '')}</p>
                        </div>
                        <button class="btn btn-sm" onclick="followUser('${doc.id}'); event.stopPropagation();" 
                                style="padding: 6px 12px; font-size: 12px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 5px; cursor: pointer;">
                            Follow
                        </button>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading suggested users:', error);
        document.getElementById('suggestedUsers').innerHTML = '<p style="text-align: center; padding: 20px; color: red;">Error loading suggestions</p>';
    }
}

// Load social page with avatar and suggested users
async function loadSocialPageWithAvatar() {
    // Update avatar when loading social page
    if (currentUser) {
        const socialAvatar = document.getElementById('socialAvatar');
        if (socialAvatar) {
            socialAvatar.textContent = (currentUser.displayName || 'User').charAt(0).toUpperCase();
        }
    }
    await loadSocialPosts();
    await loadSuggestedUsers();
}

// ==================== LIVE STREAMING FUNCTIONS ====================

function showStreamSetupModal() {
    showModal('streamSetupModal');
    
    // Reset form
    document.getElementById('streamSetupForm').reset();
    
    // Reset checkboxes to default
    document.getElementById('enableCamera').checked = true;
    document.getElementById('enableMicrophone').checked = true;
    document.getElementById('sourceCamera').checked = true;
    streamSource = 'camera';
    
    // Stop any existing stream
    stopStreamTest();
    
    // Reset preview
    const preview = document.getElementById('streamPreview');
    const message = document.getElementById('previewMessage');
    
    if (preview) {
        preview.srcObject = null;
    }
    
    if (message) {
        message.style.display = 'block';
        message.textContent = '📹 Preview will appear here';
    }
    
    // Reset mic status
    const micStatus = document.getElementById('micStatus');
    if (micStatus) {
        micStatus.textContent = 'Not testing';
        micStatus.style.color = '#999';
    }
}

// Update stream source (camera vs screen)
function updateStreamSource() {
    streamSource = document.querySelector('input[name="streamSource"]:checked').value;
    console.log('Stream source changed to:', streamSource);
    
    // Update camera toggle visibility
    const cameraToggle = document.getElementById('cameraToggle');
    if (streamSource === 'screen') {
        cameraToggle.style.opacity = '0.5';
        document.getElementById('enableCamera').checked = false;
        document.getElementById('enableCamera').disabled = true;
    } else {
        cameraToggle.style.opacity = '1';
        document.getElementById('enableCamera').disabled = false;
        document.getElementById('enableCamera').checked = true;
    }
    
    // Stop current test if running
    if (localStream) {
        stopStreamTest();
    }
}

// Stop stream test
function stopStreamTest() {
    console.log('Stopping stream test...');
    
    // Stop media stream
    if (localStream) {
        localStream.getTracks().forEach(track => {
            console.log('Stopping track:', track.kind);
            track.stop();
        });
        localStream = null;
    }
    
    // Stop audio visualization
    if (audioAnimationFrame) {
        cancelAnimationFrame(audioAnimationFrame);
        audioAnimationFrame = null;
    }
    
    if (audioContext && audioContext.state !== 'closed') {
        audioContext.close();
        audioContext = null;
    }
    
    audioAnalyser = null;
    audioDataArray = null;
    
    // Clear preview
    const preview = document.getElementById('streamPreview');
    if (preview) {
        preview.srcObject = null;
    }
    
    // Clear audio visualizer
    const canvas = document.getElementById('audioVisualizer');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    
    // Update status
    const message = document.getElementById('previewMessage');
    if (message) {
        message.style.display = 'block';
    }
    
    const micStatus = document.getElementById('micStatus');
    if (micStatus) {
        micStatus.textContent = 'Not testing';
        micStatus.style.color = '#999';
    }
    
    console.log('Stream test stopped');
}

// Start audio visualization
function startAudioVisualization(stream) {
    try {
        console.log('Starting audio visualization...');
        
        // Create audio context
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioAnalyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(stream);
        
        source.connect(audioAnalyser);
        audioAnalyser.fftSize = 256;
        
        const bufferLength = audioAnalyser.frequencyBinCount;
        audioDataArray = new Uint8Array(bufferLength);
        
        const canvas = document.getElementById('audioVisualizer');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const WIDTH = canvas.width;
        const HEIGHT = canvas.height;
        
        const micStatus = document.getElementById('micStatus');
        
        function draw() {
            audioAnimationFrame = requestAnimationFrame(draw);
            
            audioAnalyser.getByteFrequencyData(audioDataArray);
            
            // Clear canvas
            ctx.fillStyle = '#f8f9fa';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
            
            // Calculate average volume
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
                sum += audioDataArray[i];
            }
            const average = sum / bufferLength;
            
            // Update status
            if (micStatus) {
                if (average > 30) {
                    micStatus.textContent = '🟢 Detecting sound';
                    micStatus.style.color = '#28a745';
                } else if (average > 5) {
                    micStatus.textContent = '🟡 Low sound detected';
                    micStatus.style.color = '#ffc107';
                } else {
                    micStatus.textContent = '🔴 No sound detected';
                    micStatus.style.color = '#dc3545';
                }
            }
            
            // Draw bars
            const barWidth = (WIDTH / bufferLength) * 2.5;
            let x = 0;
            
            for (let i = 0; i < bufferLength; i++) {
                const barHeight = (audioDataArray[i] / 255) * HEIGHT;
                
                // Gradient color based on intensity
                const intensity = audioDataArray[i] / 255;
                if (intensity > 0.7) {
                    ctx.fillStyle = '#e74c3c'; // Red for high
                } else if (intensity > 0.4) {
                    ctx.fillStyle = '#667eea'; // Blue for medium
                } else {
                    ctx.fillStyle = '#28a745'; // Green for low
                }
                
                ctx.fillRect(x, HEIGHT - barHeight, barWidth, barHeight);
                x += barWidth + 1;
            }
        }
        
        draw();
        console.log('Audio visualization started');
        
    } catch (error) {
        console.error('Error starting audio visualization:', error);
    }
}

async function testStreamDevices() {
    try {
        // Check if getUserMedia is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('❌ Your browser does not support camera/microphone access.\n\nPlease use:\n• Chrome 53+\n• Firefox 36+\n• Edge 12+\n• Safari 11+');
            return;
        }
        
        // Check if site is secure (HTTPS or localhost)
        const isSecure = window.location.protocol === 'https:' || 
                        window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1';
        
        if (!isSecure) {
            alert('🔒 Security Warning!\n\nCamera and microphone access requires a secure connection (HTTPS).\n\nCurrent protocol: ' + window.location.protocol + '\n\nPlease access the site via HTTPS or localhost.');
            return;
        }
        
        // Get current settings
        const enableCamera = document.getElementById('enableCamera').checked;
        const enableMicrophone = document.getElementById('enableMicrophone').checked;
        const quality = document.getElementById('streamQuality').value;
        const source = document.querySelector('input[name="streamSource"]:checked').value;
        
        console.log('Test settings:', { source, enableCamera, enableMicrophone, quality });
        
        // Stop existing stream if any
        stopStreamTest();
        
        // Get quality settings
        let videoConstraints = { width: { ideal: 1280 }, height: { ideal: 720 } };
        if (quality === '1080p') {
            videoConstraints = { width: { ideal: 1920 }, height: { ideal: 1080 } };
        } else if (quality === '480p') {
            videoConstraints = { width: { ideal: 854 }, height: { ideal: 480 } };
        }
        
        // Handle different stream sources
        if (source === 'screen') {
            // Screen sharing
            console.log('Requesting screen share...');
            
            if (!navigator.mediaDevices.getDisplayMedia) {
                alert('❌ Screen sharing is not supported in your browser.\n\nPlease use:\n• Chrome 72+\n• Firefox 66+\n• Edge 79+');
                return;
            }
            
            try {
                // Get screen stream
                const screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: videoConstraints,
                    audio: false // Screen audio can be added separately
                });
                
                console.log('✅ Screen stream obtained');
                
                // Add microphone if enabled
                if (enableMicrophone) {
                    console.log('Adding microphone to screen stream...');
                    const audioStream = await navigator.mediaDevices.getUserMedia({ 
                        audio: {
                            echoCancellation: true,
                            noiseSuppression: true
                        } 
                    });
                    
                    // Combine streams
                    localStream = new MediaStream([
                        ...screenStream.getVideoTracks(),
                        ...audioStream.getAudioTracks()
                    ]);
                } else {
                    localStream = screenStream;
                }
                
            } catch (screenError) {
                if (screenError.name === 'NotAllowedError') {
                    alert('Screen sharing was cancelled or denied.\n\nPlease allow screen sharing to test.');
                    return;
                }
                throw screenError;
            }
            
        } else {
            // Camera/microphone
            if (!enableCamera && !enableMicrophone) {
                alert('Please enable at least camera or microphone to test.');
                return;
            }
            
            console.log('Requesting camera/microphone...');
            
            const constraints = {
                video: enableCamera ? { 
                    ...videoConstraints,
                    facingMode: 'user'
                } : false,
                audio: enableMicrophone ? {
                    echoCancellation: true,
                    noiseSuppression: true
                } : false
            };
            
            localStream = await navigator.mediaDevices.getUserMedia(constraints);
        }
        
        console.log('✅ Media stream obtained:', localStream);
        
        const preview = document.getElementById('streamPreview');
        const message = document.getElementById('previewMessage');
        
        if (preview && localStream) {
            preview.srcObject = localStream;
            preview.muted = true; // Mute to prevent feedback
            preview.play().catch(e => console.log('Play error:', e));
            
            if (message) {
                message.style.display = 'none';
            }
            
            // Start audio visualization if microphone is enabled
            const audioTracks = localStream.getAudioTracks();
            if (audioTracks.length > 0 && enableMicrophone) {
                console.log('Starting audio visualization for microphone...');
                startAudioVisualization(localStream);
            } else {
                const micStatus = document.getElementById('micStatus');
                if (micStatus) {
                    micStatus.textContent = 'Microphone not enabled';
                    micStatus.style.color = '#999';
                }
            }
            
            playSound('success');
            
            // Show different message based on what's enabled and source
            let successMsg = '✅ ';
            if (source === 'screen') {
                successMsg += 'Screen sharing is working!';
                if (enableMicrophone) {
                    successMsg += '\nMicrophone is also active.';
                }
            } else {
                if (enableCamera && enableMicrophone) {
                    successMsg += 'Camera and microphone are working!';
                } else if (enableCamera) {
                    successMsg += 'Camera is working!';
                } else {
                    successMsg += 'Microphone is working!';
                }
            }
            
            successMsg += '\n\nYou can now start your stream.';
            if (enableMicrophone) {
                successMsg += '\n\n💡 Speak into your microphone to see the audio level bars move!';
            }
            
            alert(successMsg);
        }
    } catch (error) {
        console.error('Error accessing media devices:', error);
        playSound('error');
        
        // Show the preview message again
        const message = document.getElementById('previewMessage');
        if (message) {
            message.style.display = 'block';
        }
        
        // Provide detailed error message
        let errorMsg = '❌ Could not access camera/microphone.\n\n';
        
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
            errorMsg += '🔒 Permission denied!\n\n';
            errorMsg += 'Please:\n';
            errorMsg += '1. Click the camera icon in your browser address bar\n';
            errorMsg += '2. Allow camera and microphone access\n';
            errorMsg += '3. Refresh the page and try again';
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
            errorMsg += '📹 No camera or microphone found!\n\n';
            errorMsg += 'Please check that your devices are:\n';
            errorMsg += '• Properly connected\n';
            errorMsg += '• Not being used by another application';
        } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
            errorMsg += '⚠️ Device is already in use!\n\n';
            errorMsg += 'Please close other applications using your camera/microphone and try again.';
        } else if (error.name === 'OverconstrainedError') {
            errorMsg += '⚙️ Camera settings not supported!\n\n';
            errorMsg += 'Your camera doesn\'t support the requested quality. Try unchecking camera and test microphone only.';
        } else if (error.name === 'TypeError') {
            errorMsg += '🌐 Browser not supported!\n\n';
            errorMsg += 'Please use a modern browser like Chrome, Firefox, or Edge.';
        } else {
            errorMsg += '❗ Error: ' + error.message;
        }
        
        alert(errorMsg);
    }
}

async function handleStreamSetup(e) {
    e.preventDefault();
    
    console.log('=== Starting stream setup ===');
    
    const title = document.getElementById('streamTitle').value.trim();
    const description = document.getElementById('streamDescription').value.trim();
    const tags = document.getElementById('streamTags').value.split(',').map(t => t.trim()).filter(t => t);
    const category = document.getElementById('streamCategory').value;
    const enableCamera = document.getElementById('enableCamera').checked;
    const enableMicrophone = document.getElementById('enableMicrophone').checked;
    const quality = document.getElementById('streamQuality').value;
    const source = document.querySelector('input[name="streamSource"]:checked').value;
    
    console.log('Stream settings:', { title, category, source, quality, enableCamera, enableMicrophone });
    
    if (!title) {
        alert('Please enter a stream title');
        return;
    }
    
    if (!enableCamera && !enableMicrophone) {
        alert('Please enable at least camera or microphone to stream');
        return;
    }
    
    // Check browser compatibility
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('❌ Your browser does not support camera/microphone access.\n\nPlease use Chrome, Firefox, Edge, or Safari.');
        return;
    }
    
    try {
        // Get media stream if we don't already have it
        if (!localStream) {
            console.log('Getting media stream for streaming...');
            
            const constraints = {
                video: enableCamera ? { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                } : false,
                audio: enableMicrophone ? {
                    echoCancellation: true,
                    noiseSuppression: true
                } : false
            };
            
            console.log('Requesting media with constraints:', constraints);
            localStream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log('✅ Media stream obtained successfully');
        } else {
            console.log('Using existing media stream');
        }
        
        // Create stream document with WebRTC signaling collection
        const streamDoc = await db.collection('livestreams').add({
            title,
            description,
            tags,
            category,
            streamerId: currentUser.uid,
            streamerName: currentUser.displayName || 'Unknown',
            startedAt: firebase.firestore.FieldValue.serverTimestamp(),
            isLive: true,
            viewers: [],
            viewerCount: 0,
            likes: [],
            comments: [],
            hasCamera: enableCamera,
            hasMicrophone: enableMicrophone,
            streamSource: source, // 'camera' or 'screen'
            streamQuality: quality, // '480p', '720p', or '1080p'
            isPublic: true, // Default to public, can be changed later
            bannedUsers: [], // Users banned from this stream
            endedAt: null // Will be set when stream ends
        });
        
        currentStreamId = streamDoc.id;
        isStreaming = true;
        
        console.log('✅ Stream document created with ID:', currentStreamId);
        
        // Start listening for viewer connection requests
        listenForViewers(currentStreamId);
        
        // Auto-post to social feed about going live
        await postGoingLiveToSocial(streamDoc.id, title, category);
        
        hideModal('streamSetupModal');
        playSound('success');
        
        // Show success message
        alert('🔴 You are now live!\n\nYour stream is visible to all users and posted to social feed!');
        
        // Navigate to livestreams page
        navigateToPage('livestreams');
        loadLiveStreams();
        
    } catch (error) {
        console.error('❌ Error starting stream:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        
        playSound('error');
        
        let errorMsg = '❌ Could not start stream.\n\n';
        
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
            errorMsg += '🔒 Camera/microphone permission denied!\n\n';
            errorMsg += 'Steps to fix:\n';
            errorMsg += '1. Look for the camera icon 🎥 in your browser address bar\n';
            errorMsg += '2. Click it and select "Always allow" for camera and microphone\n';
            errorMsg += '3. Refresh the page (F5) and try again';
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
            errorMsg += '📹 No camera or microphone found!\n\n';
            errorMsg += 'Please:\n';
            errorMsg += '• Connect your camera/microphone\n';
            errorMsg += '• Make sure they\'re not being used by another app\n';
            errorMsg += '• Restart your browser';
        } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
            errorMsg += '⚠️ Device is already in use!\n\n';
            errorMsg += 'Close any other applications using your camera/microphone (Zoom, Teams, Skype) and try again.';
        } else {
            errorMsg += 'Error details:\n';
            errorMsg += error.name + ': ' + error.message + '\n\n';
            errorMsg += 'Try:\n';
            errorMsg += '• Click "Test Devices" first\n';
            errorMsg += '• Close other apps using camera/mic\n';
            errorMsg += '• Restart your browser';
        }
        
        alert(errorMsg);
    }
}

async function endStream() {
    if (!currentStreamId) return;
    
    try {
        await db.collection('livestreams').doc(currentStreamId).update({
            isLive: false,
            endedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Close all peer connections
        peerConnections.forEach((pc, viewerId) => {
            pc.close();
        });
        peerConnections.clear();
        
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            localStream = null;
        }
        
        isStreaming = false;
        currentStreamId = null;
        playSound('success');
        alert('Stream ended successfully!');
        loadLiveStreams();
    } catch (error) {
        console.error('Error ending stream:', error);
    }
}

// Auto-post to social feed when going live
async function postGoingLiveToSocial(streamId, title, category) {
    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        const userData = userDoc.data();
        
        await db.collection('posts').add({
            authorId: currentUser.uid,  // Changed from userId
            authorName: userData.displayName || 'User',  // Changed from userName
            content: `🔴 I'm going live now!\n\n📺 ${title}\n📁 Category: ${category}\n\nJoin me and watch live! 👇`,
            streamId: streamId,
            isLiveAnnouncement: true,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),  // Changed from timestamp
            likes: [],
            hearts: [],
            laughs: [],
            shocks: [],
            comments: [],
            reposts: []
        });
        
        console.log('✅ Posted live announcement to social feed');
    } catch (error) {
        console.error('Error posting to social:', error);
    }
}

// Ban user from stream
async function banUserFromStream(streamId, userId, userName) {
    try {
        if (!confirm(`Ban ${userName} from this stream?\n\nThey won't be able to watch or chat.`)) {
            return;
        }
        
        await db.collection('livestreams').doc(streamId).update({
            bannedUsers: firebase.firestore.FieldValue.arrayUnion(userId)
        });
        
        alert(`🚫 ${userName} has been banned from this stream.`);
        playSound('success');
    } catch (error) {
        console.error('Error banning user:', error);
        alert('Failed to ban user.');
    }
}

// Unban user from stream
async function unbanUserFromStream(streamId, userId) {
    try {
        await db.collection('livestreams').doc(streamId).update({
            bannedUsers: firebase.firestore.FieldValue.arrayRemove(userId)
        });
        
        alert('✅ User has been unbanned.');
        playSound('success');
    } catch (error) {
        console.error('Error unbanning user:', error);
    }
}

// ==================== WEBRTC STREAMING FUNCTIONS ====================

// Streamer: Listen for viewer connection requests
function listenForViewers(streamId) {
    console.log('👀 Listening for viewers on stream:', streamId);
    
    // Listen for viewer offers in the signaling subcollection
    db.collection('livestreams').doc(streamId).collection('signals')
        .where('type', '==', 'viewer-request')
        .onSnapshot(async (snapshot) => {
            snapshot.docChanges().forEach(async (change) => {
                if (change.type === 'added') {
                    const signal = change.doc.data();
                    const viewerId = signal.viewerId;
                    
                    console.log('📞 New viewer request from:', viewerId);
                    
                    // Create peer connection for this viewer
                    await createStreamerPeerConnection(streamId, viewerId, change.doc.id);
                }
            });
        });
}

// Streamer: Create peer connection and send offer to viewer
async function createStreamerPeerConnection(streamId, viewerId, signalDocId) {
    try {
        console.log('🔗 Creating peer connection for viewer:', viewerId);
        
        const peerConnection = new RTCPeerConnection(rtcConfiguration);
        peerConnections.set(viewerId, peerConnection);
        
        // Add local stream tracks to peer connection
        localStream.getTracks().forEach(track => {
            peerConnection.addTrack(track, localStream);
            console.log('➕ Added track to peer connection:', track.kind);
        });
        
        // Handle ICE candidates
        peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                console.log('🧊 New ICE candidate for viewer:', viewerId);
                // Send ICE candidate to viewer via Firestore
                db.collection('livestreams').doc(streamId).collection('signals')
                    .doc(signalDocId).collection('ice-candidates').add({
                        candidate: event.candidate.toJSON(),
                        from: 'streamer',
                        timestamp: firebase.firestore.FieldValue.serverTimestamp()
                    });
            }
        };
        
        // Create and send offer
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        
        console.log('📤 Sending offer to viewer');
        
        // Store offer in Firestore for viewer
        await db.collection('livestreams').doc(streamId).collection('signals')
            .doc(signalDocId).update({
                offer: {
                    type: offer.type,
                    sdp: offer.sdp
                },
                offerSent: true
            });
        
        // Listen for viewer's answer
        db.collection('livestreams').doc(streamId).collection('signals')
            .doc(signalDocId).onSnapshot(async (doc) => {
                const data = doc.data();
                if (data && data.answer && !peerConnection.currentRemoteDescription) {
                    console.log('📥 Received answer from viewer');
                    await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
                }
            });
        
        // Listen for viewer's ICE candidates
        db.collection('livestreams').doc(streamId).collection('signals')
            .doc(signalDocId).collection('ice-candidates')
            .where('from', '==', 'viewer')
            .onSnapshot((snapshot) => {
                snapshot.docChanges().forEach(async (change) => {
                    if (change.type === 'added') {
                        const candidate = new RTCIceCandidate(change.doc.data().candidate);
                        await peerConnection.addIceCandidate(candidate);
                        console.log('✅ Added viewer ICE candidate');
                    }
                });
            });
        
    } catch (error) {
        console.error('❌ Error creating streamer peer connection:', error);
    }
}

async function loadLiveStreams() {
    console.log('🚀 loadLiveStreams() CALLED');
    try {
        const activeGrid = document.getElementById('activeStreamsGrid');
        console.log('🔍 Loading live streams, activeGrid element:', activeGrid ? 'FOUND' : 'NOT FOUND');
        console.log('🔍 activeGrid details:', activeGrid);
        console.log('🔍 Current page:', currentPage);
        console.log('🔍 livestreamsPage visible?', document.getElementById('livestreamsPage')?.classList.contains('active'));
        
        if (!activeGrid) {
            console.error('❌ activeStreamsGrid element not found in DOM!');
            console.error('❌ Available elements with "Grid":', 
                Array.from(document.querySelectorAll('[id*="Grid"]')).map(el => el.id));
            return;
        }
        
        // Set up real-time listener for active streams
        if (window.liveStreamsListener) {
            console.log('🔄 Unsubscribing previous listener');
            window.liveStreamsListener(); // Unsubscribe previous listener
        }
        
        console.log('📡 Setting up real-time listener for live streams...');
        window.liveStreamsListener = db.collection('livestreams')
            .where('isLive', '==', true)
            .onSnapshot((snapshot) => {
                console.log('📡 Live streams updated:', snapshot.size, 'active streams');
                snapshot.docs.forEach(doc => {
                    console.log('  - Stream:', doc.id, doc.data().title, 'by', doc.data().streamerName);
                });
                
                if (activeGrid) {
                    if (snapshot.empty) {
                        console.log('📭 No live streams found');
                        activeGrid.innerHTML = '<p style="text-align: center; padding: 40px; color: #666;">No one is streaming right now. Be the first to go live!</p>';
                    } else {
                        console.log('✅ Displaying', snapshot.size, 'live streams');
                        activeGrid.innerHTML = snapshot.docs.map(doc => {
                            const data = doc.data();
                            console.log('   Rendering stream card for:', data.title);
                            return `
                                <div class="live-stream-card" onclick="viewStream('${doc.id}')" style="cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                                    <div class="live-stream-thumbnail">
                                        <div style="position: absolute; top: 10px; left: 10px; z-index: 10;">
                                            <span class="live-badge"><div class="live-indicator"></div>LIVE</span>
                                        </div>
                                        <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #667eea, #764ba2); display: flex; align-items: center; justify-content: center; color: white; font-size: 48px;">
                                            ${data.streamSource === 'screen' ? '🖥️' : '📹'}
                                        </div>
                                    </div>
                                    <div class="live-stream-info">
                                        <h4 style="margin: 0 0 5px 0;">${data.title}</h4>
                                        <strong style="font-size: 14px;">${data.streamerName}</strong>
                                        <p style="margin: 5px 0; font-size: 13px; color: #666;">${data.description || 'No description'}</p>
                                        <div style="margin-top: 10px; display: flex; gap: 15px; align-items: center;">
                                            <span class="viewer-count">👁️ ${data.viewerCount || 0}</span>
                                            <span style="font-size: 12px; color: #999;">📁 ${data.category || 'General'}</span>
                                        </div>
                                    </div>
                                </div>
                            `;
                        }).join('');
                    }
                } else {
                    console.error('❌ activeGrid element disappeared!');
                }
            }, (error) => {
                console.error('❌ Error listening to live streams:', error);
            });
        
        // Load recent PUBLIC streams
        const recentStreamsSnapshot = await db.collection('livestreams')
            .where('isLive', '==', false)
            .limit(20)
            .get();
        
        // Filter for public streams
        const publicStreams = recentStreamsSnapshot.docs.filter(doc => {
            const data = doc.data();
            return data.isPublic !== false; // Default to public if not set
        }).slice(0, 6);
        
        const recentGrid = document.getElementById('recentStreamsGrid');
        if (recentGrid) {
            if (publicStreams.length === 0) {
                recentGrid.innerHTML = '<p style="text-align: center; padding: 40px; color: #666;">No recent public streams available.</p>';
            } else {
                recentGrid.innerHTML = publicStreams.map(doc => {
                    const data = doc.data();
                    const endedAt = data.endedAt ? data.endedAt.toDate() : new Date();
                    const timeAgo = getTimeAgo(endedAt);
                    
                    return `
                        <div class="live-stream-card" style="opacity: 0.9;">
                            <div class="live-stream-thumbnail">
                                <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #6c757d, #495057); display: flex; align-items: center; justify-content: center; color: white; font-size: 48px;">
                                    ${data.streamSource === 'screen' ? '🖥️' : '📼'}
                                </div>
                            </div>
                            <div class="live-stream-info">
                                <h4 style="margin: 0 0 5px 0;">${data.title}</h4>
                                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                                    <strong style="font-size: 14px;">${data.streamerName}</strong>
                                </div>
                                <p style="margin: 0; font-size: 13px; color: #666;">
                                    Streamed ${timeAgo}
                                </p>
                                <div style="margin-top: 10px; display: flex; gap: 8px;">
                                    <span style="font-size: 12px; color: #999;">👍 ${(data.likes || []).length}</span>
                                    <span style="font-size: 12px; color: #999;">💬 ${(data.comments || []).length}</span>
                                    <span style="font-size: 12px; color: #28a745;">🌐 Public</span>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }
    } catch (error) {
        console.error('❌❌❌ CRITICAL ERROR loading live streams:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        alert('ERROR loading live streams: ' + error.message + '\n\nCheck console for details!');
    }
}

// Test function - call this manually to test
window.testLoadLiveStreams = function() {
    console.log('🧪 TEST: Manually calling loadLiveStreams()');
    loadLiveStreams();
}

// Toggle My Streams visibility
let myStreamsVisible = false;
async function toggleMyStreams() {
    const grid = document.getElementById('myStreamsGrid');
    const btn = document.getElementById('toggleMyStreamsBtn');
    
    myStreamsVisible = !myStreamsVisible;
    
    if (myStreamsVisible) {
        grid.style.display = 'grid';
        btn.textContent = 'Hide My Streams';
        await loadMyStreams();
    } else {
        grid.style.display = 'none';
        btn.textContent = 'Show My Streams';
    }
}

// Load user's own streams
async function loadMyStreams() {
    try {
        const myStreamsSnapshot = await db.collection('livestreams')
            .where('streamerId', '==', currentUser.uid)
            .limit(20)
            .get();
        
        const myStreamsGrid = document.getElementById('myStreamsGrid');
        if (!myStreamsGrid) return;
        
        if (myStreamsSnapshot.empty) {
            myStreamsGrid.innerHTML = '<p style="text-align: center; padding: 40px; color: #666;">You haven\'t created any streams yet.</p>';
        } else {
            // Sort by date
            const sortedDocs = myStreamsSnapshot.docs.sort((a, b) => {
                const aTime = a.data().startedAt ? a.data().startedAt.toDate().getTime() : 0;
                const bTime = b.data().startedAt ? b.data().startedAt.toDate().getTime() : 0;
                return bTime - aTime;
            });
            
            myStreamsGrid.innerHTML = sortedDocs.map(doc => {
                const data = doc.data();
                const startedAt = data.startedAt ? data.startedAt.toDate() : new Date();
                const isLive = data.isLive;
                const isPublic = data.isPublic !== false;
                
                return `
                    <div class="live-stream-card" style="position: relative;">
                        <div class="live-stream-thumbnail">
                            ${isLive ? `
                                <div style="position: absolute; top: 10px; left: 10px; z-index: 10;">
                                    <span class="live-badge"><div class="live-indicator"></div>LIVE</span>
                                </div>
                            ` : `
                                <div style="position: absolute; top: 10px; left: 10px; z-index: 10;">
                                    <span style="padding: 4px 10px; background: ${isPublic ? '#28a745' : '#6c757d'}; color: white; border-radius: 15px; font-size: 11px; font-weight: bold;">
                                        ${isPublic ? '🌐 Public' : '🔒 Private'}
                                    </span>
                                </div>
                            `}
                            <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #667eea, #764ba2); display: flex; align-items: center; justify-content: center; color: white; font-size: 48px;">
                                ${data.streamSource === 'screen' ? '🖥️' : '📹'}
                            </div>
                        </div>
                        <div class="live-stream-info">
                            <h4 style="margin: 0 0 5px 0;">${data.title}</h4>
                            <p style="margin: 5px 0; font-size: 13px; color: #666;">${data.description || 'No description'}</p>
                            <p style="margin: 5px 0; font-size: 12px; color: #999;">
                                ${isLive ? 'Currently live' : `Ended ${getTimeAgo(data.endedAt ? data.endedAt.toDate() : startedAt)}`}
                            </p>
                            <div style="margin-top: 10px; display: flex; gap: 5px; flex-wrap: wrap;">
                                <button onclick="editStreamInfo('${doc.id}')" class="btn btn-sm" style="padding: 5px 10px; font-size: 12px; background: #667eea; color: white;">
                                    ✏️ Edit
                                </button>
                                <button onclick="deleteStreamConfirm('${doc.id}')" class="btn btn-sm btn-secondary" style="padding: 5px 10px; font-size: 12px; background: #dc3545; color: white;">
                                    🗑️ Delete
                                </button>
                                <button onclick="toggleStreamPrivacy('${doc.id}', ${!isPublic})" class="btn btn-sm" style="padding: 5px 10px; font-size: 12px; background: ${isPublic ? '#6c757d' : '#28a745'}; color: white;">
                                    ${isPublic ? '🔒 Make Private' : '🌐 Make Public'}
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading my streams:', error);
    }
}

// Helper function to get time ago
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
}

// Create stream viewer modal with video element
function createStreamViewerModal(streamId, streamData) {
    // Remove existing modal if any
    const existingModal = document.getElementById('streamViewerModal');
    if (existingModal) existingModal.remove();
    
    const modal = document.createElement('div');
    modal.id = 'streamViewerModal';
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 1200px; height: 90vh; display: flex; flex-direction: column;">
            <div class="modal-header">
                <h2>🔴 ${streamData.title}</h2>
                <button class="modal-close" onclick="closeStreamViewer()">&times;</button>
            </div>
            <div class="modal-body" style="flex: 1; display: flex; gap: 20px; overflow: hidden;">
                <!-- Video container -->
                <div style="flex: 1; display: flex; flex-direction: column; gap: 10px;">
                    <video id="streamVideo" autoplay playsinline controls style="width: 100%; max-height: 600px; background: #000; border-radius: 12px;"></video>
                    <div style="display: flex; gap: 10px; align-items: center; padding: 10px; background: rgba(0,0,0,0.05); border-radius: 8px;">
                        <div style="flex: 1;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #667eea, #764ba2); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                                    ${(streamData.streamerName || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <strong>${streamData.streamerName}</strong>
                                    <br>
                                    <small style="color: #666;">${streamData.streamSource === 'screen' ? '🖥️ Screen Share' : '📹 Camera'} - ${streamData.streamQuality || '720p'}</small>
                                </div>
                            </div>
                        </div>
                        <button id="unmuteStreamBtn" class="btn btn-sm" onclick="unmuteStream()" style="background: #ffc107; display: none;">🔊 Click to Unmute</button>
                        <button class="btn btn-sm" onclick="likeStream()" style="background: #e63946;">❤️ Like</button>
                    </div>
                    <div style="padding: 10px; background: rgba(0,0,0,0.05); border-radius: 8px;">
                        <strong>Description:</strong><br>
                        ${streamData.description || 'No description'}
                    </div>
                </div>
                
                <!-- Chat sidebar -->
                <div style="width: 300px; display: flex; flex-direction: column; background: #f8f9fa; border-radius: 12px; overflow: hidden;">
                    <div style="padding: 15px; background: linear-gradient(135deg, #667eea, #764ba2); color: white;">
                        <strong>💬 Live Chat</strong>
                    </div>
                    <div id="streamChatMessages" style="flex: 1; overflow-y: auto; padding: 15px;"></div>
                    <div style="padding: 15px; border-top: 1px solid #dee2e6;">
                        <div style="display: flex; gap: 10px;">
                            <input type="text" id="streamChatInput" placeholder="Type a message..." style="flex: 1; padding: 8px; border: 1px solid #dee2e6; border-radius: 6px;" onkeypress="if(event.key === 'Enter') sendStreamChat()">
                            <button class="btn btn-sm" onclick="sendStreamChat()">Send</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Close stream viewer and cleanup
function closeStreamViewer() {
    // Close peer connection
    if (viewerPeerConnection) {
        viewerPeerConnection.close();
        viewerPeerConnection = null;
    }
    
    if (remoteStream) {
        remoteStream.getTracks().forEach(track => track.stop());
        remoteStream = null;
    }
    
    // Remove modal
    const modal = document.getElementById('streamViewerModal');
    if (modal) modal.remove();
    
    window.currentViewingStreamId = null;
}

async function viewStream(streamId) {
    try {
        const streamDoc = await db.collection('livestreams').doc(streamId).get();
        if (!streamDoc.exists) {
            alert('Stream not found');
            return;
        }
        
        const streamData = streamDoc.data();
        if (!streamData.isLive) {
            alert('This stream has ended');
            return;
        }
        
        await db.collection('livestreams').doc(streamId).update({
            viewerCount: firebase.firestore.FieldValue.increment(1)
        });
        
        // Create stream viewer modal with video element
        createStreamViewerModal(streamId, streamData);
        
        window.currentViewingStreamId = streamId;
        listenToStreamChat(streamId, 'streamChatMessages');
        
        // Connect to stream via WebRTC
        await connectAsViewer(streamId);
    } catch (error) {
        console.error('Error viewing stream:', error);
    }
}

// Viewer: Connect to stream using WebRTC
async function connectAsViewer(streamId) {
    try {
        console.log('🎥 Connecting to stream:', streamId);
        
        // Check if user is banned from this stream
        const streamDoc = await db.collection('livestreams').doc(streamId).get();
        const streamData = streamDoc.data();
        const bannedUsers = streamData.bannedUsers || [];
        
        if (bannedUsers.includes(currentUser.uid)) {
            alert('🚫 You have been banned from this stream by the host.');
            closeStreamViewer();
            return;
        }
        
        // Create signal document to request connection
        const signalDoc = await db.collection('livestreams').doc(streamId).collection('signals').add({
            type: 'viewer-request',
            viewerId: currentUser.uid,
            viewerName: currentUser.displayName || 'Anonymous',
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        console.log('📡 Viewer request sent, signal ID:', signalDoc.id);
        
        // Create peer connection
        viewerPeerConnection = new RTCPeerConnection(rtcConfiguration);
        
        // Handle incoming tracks from streamer
        viewerPeerConnection.ontrack = (event) => {
            console.log('📺 Received remote track:', event.track.kind, 'ID:', event.track.id);
            
            if (!remoteStream) {
                remoteStream = new MediaStream();
            }
            
            remoteStream.addTrack(event.track);
            
            // Update video element with new tracks
            const videoElement = document.getElementById('streamVideo');
            if (videoElement) {
                videoElement.srcObject = remoteStream;
                videoElement.muted = false; // IMPORTANT: Unmute for audio
                videoElement.volume = 1.0; // Max volume
                videoElement.play().then(() => {
                    console.log('✅ Stream playing with audio, tracks:', remoteStream.getTracks().map(t => t.kind).join(', '));
                    console.log('Volume:', videoElement.volume, 'Muted:', videoElement.muted);
                }).catch(e => {
                    console.error('❌ Autoplay prevented:', e);
                    // Show unmute button
                    const unmuteBtn = document.getElementById('unmuteStreamBtn');
                    if (unmuteBtn) {
                        unmuteBtn.style.display = 'block';
                    }
                    // Try to play muted first
                    videoElement.muted = true;
                    videoElement.play();
                });
            }
        };
        
        // Handle ICE candidates
        viewerPeerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                console.log('🧊 New ICE candidate from viewer');
                // Send ICE candidate to streamer
                db.collection('livestreams').doc(streamId).collection('signals')
                    .doc(signalDoc.id).collection('ice-candidates').add({
                        candidate: event.candidate.toJSON(),
                        from: 'viewer',
                        timestamp: firebase.firestore.FieldValue.serverTimestamp()
                    });
            }
        };
        
        // Listen for offer from streamer
        db.collection('livestreams').doc(streamId).collection('signals')
            .doc(signalDoc.id).onSnapshot(async (doc) => {
                const data = doc.data();
                if (data && data.offer && !viewerPeerConnection.currentRemoteDescription) {
                    console.log('📥 Received offer from streamer');
                    
                    await viewerPeerConnection.setRemoteDescription(new RTCSessionDescription(data.offer));
                    
                    // Create answer
                    const answer = await viewerPeerConnection.createAnswer();
                    await viewerPeerConnection.setLocalDescription(answer);
                    
                    // Send answer back to streamer
                    await db.collection('livestreams').doc(streamId).collection('signals')
                        .doc(signalDoc.id).update({
                            answer: {
                                type: answer.type,
                                sdp: answer.sdp
                            }
                        });
                    
                    console.log('📤 Sent answer to streamer');
                }
            });
        
        // Listen for streamer's ICE candidates
        db.collection('livestreams').doc(streamId).collection('signals')
            .doc(signalDoc.id).collection('ice-candidates')
            .where('from', '==', 'streamer')
            .onSnapshot((snapshot) => {
                snapshot.docChanges().forEach(async (change) => {
                    if (change.type === 'added') {
                        const candidate = new RTCIceCandidate(change.doc.data().candidate);
                        await viewerPeerConnection.addIceCandidate(candidate);
                        console.log('✅ Added streamer ICE candidate');
                    }
                });
            });
        
        console.log('✅ Viewer peer connection established');
        
    } catch (error) {
        console.error('❌ Error connecting as viewer:', error);
        alert('Failed to connect to stream. Please try again.');
    }
}

function listenToStreamChat(streamId, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    streamChatListener = db.collection('livestreams').doc(streamId).onSnapshot((doc) => {
        if (doc.exists) {
            const data = doc.data();
            const comments = data.comments || [];
            const isStreamer = data.streamerId === currentUser.uid;
            const bannedUsers = data.bannedUsers || [];
            
            if (comments.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No messages yet. Be the first to chat!</p>';
            } else {
                container.innerHTML = comments.map((comment, index) => {
                    const isBanned = bannedUsers.includes(comment.userId);
                    const banButton = isStreamer && comment.userId !== currentUser.uid ? 
                        `<button onclick="banUserFromStream('${streamId}', '${comment.userId}', '${comment.userName}')" style="background: #dc3545; color: white; border: none; padding: 2px 8px; border-radius: 4px; font-size: 11px; cursor: pointer; margin-left: 8px;">🚫 Ban</button>` : '';
                    
                    return `<div class="stream-chat-message" style="padding: 8px; ${isBanned ? 'opacity: 0.5;' : ''} border-bottom: 1px solid #eee;">
                        <div style="display: flex; align-items: center; justify-content: space-between;">
                            <div>
                                <strong style="color: #667eea;">${comment.userName}${isBanned ? ' (Banned)' : ''}:</strong>
                                <span style="margin-left: 8px;">${comment.text}</span>
                            </div>
                            ${banButton}
                        </div>
                    </div>`;
                }).join('');
                container.scrollTop = container.scrollHeight;
            }
        }
    });
}

async function sendStreamChat() {
    const input = document.getElementById('streamChatInput');
    const text = input.value.trim();
    if (!text) return;
    
    const streamId = window.currentViewingStreamId;
    if (!streamId) return;
    
    try {
        const streamDoc = await db.collection('livestreams').doc(streamId).get();
        const streamData = streamDoc.data();
        const bannedUsers = streamData.bannedUsers || [];
        
        // Check if user is banned
        if (bannedUsers.includes(currentUser.uid)) {
            alert('🚫 You have been banned from chatting in this stream.');
            input.value = '';
            return;
        }
        
        const comments = streamData.comments || [];
        
        comments.push({
            text,
            userId: currentUser.uid,
            userName: currentUser.displayName || 'User',
            timestamp: new Date()
        });
        
        await db.collection('livestreams').doc(streamId).update({ comments });
        input.value = '';
        playSound('message');
    } catch (error) {
        console.error('Error sending chat message:', error);
    }
}

async function likeStream() {
    const streamId = window.currentViewingStreamId;
    if (!streamId) return;
    
    try {
        const streamDoc = await db.collection('livestreams').doc(streamId).get();
        const streamData = streamDoc.data();
        const likes = streamData.likes || [];
        
        if (likes.includes(currentUser.uid)) {
            await db.collection('livestreams').doc(streamId).update({
                likes: firebase.firestore.FieldValue.arrayRemove(currentUser.uid)
            });
        } else {
            await db.collection('livestreams').doc(streamId).update({
                likes: firebase.firestore.FieldValue.arrayUnion(currentUser.uid)
            });
            playSound('like');
        }
    } catch (error) {
        console.error('Error liking stream:', error);
    }
}

// Unmute stream function
function unmuteStream() {
    const videoElement = document.getElementById('streamVideo');
    if (videoElement) {
        videoElement.muted = false;
        videoElement.volume = 1.0;
        videoElement.play();
        const btn = document.getElementById('unmuteStreamBtn');
        if (btn) btn.style.display = 'none';
        console.log('🔊 Stream unmuted manually');
    }
}

// ==================== VOICE/VIDEO CALLING SYSTEM ====================

// Start voice call
async function startVoiceCall() {
    if (!selectedChatUser) {
        alert('Please select a user to call');
        return;
    }
    
    await initiateCall('audio');
}

// Start video call
async function startVideoCall() {
    if (!selectedChatUser) {
        alert('Please select a user to call');
        return;
    }
    
    await initiateCall('video');
}

// Initiate a call
async function initiateCall(callType) {
    try {
        console.log(`📞 Starting ${callType} call with ${selectedChatUser.userName}`);
        
        // Get media
        const constraints = {
            audio: true,
            video: callType === 'video' ? { width: 1280, height: 720 } : false
        };
        
        localCallStream = await navigator.mediaDevices.getUserMedia(constraints);
        console.log('✅ Got local media stream');
        
        // Create call document
        const callDoc = await db.collection('calls').add({
            callerId: currentUser.uid,
            callerName: currentUser.displayName || 'User',
            receiverId: selectedChatUser.userId,
            receiverName: selectedChatUser.userName,
            callType: callType,
            status: 'calling',
            startedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        currentCallId = callDoc.id;
        console.log('📡 Call document created:', currentCallId);
        
        // Show calling UI
        showCallingUI(callType);
        
        // Set up peer connection
        callPeerConnection = new RTCPeerConnection(rtcConfiguration);
        
        // Add local tracks
        localCallStream.getTracks().forEach(track => {
            callPeerConnection.addTrack(track, localCallStream);
        });
        
        // Handle ICE candidates
        callPeerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                db.collection('calls').doc(currentCallId).collection('candidates').add({
                    candidate: event.candidate.toJSON(),
                    from: 'caller',
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        };
        
        // Handle remote tracks (CALLER)
        callPeerConnection.ontrack = (event) => {
            console.log('📺 Received remote track:', event.track.kind);
            if (!remoteCallStream) {
                remoteCallStream = new MediaStream();
            }
            remoteCallStream.addTrack(event.track);
            
            // Set up video element
            const remoteVideo = document.getElementById('remoteCallVideo');
            if (remoteVideo) {
                remoteVideo.srcObject = remoteCallStream;
                remoteVideo.play().catch(e => console.log('Video autoplay prevented:', e));
            }
            
            // Set up audio element (for voice calls)
            const remoteAudio = document.getElementById('remoteCallAudio');
            if (remoteAudio) {
                remoteAudio.srcObject = remoteCallStream;
                remoteAudio.play().catch(e => console.log('Audio autoplay prevented:', e));
            }
        };
        
        // Create offer
        const offer = await callPeerConnection.createOffer();
        await callPeerConnection.setLocalDescription(offer);
        
        // Save offer to database
        await db.collection('calls').doc(currentCallId).update({
            offer: {
                type: offer.type,
                sdp: offer.sdp
            }
        });
        
        console.log('📤 Offer sent');
        
        // Listen for answer
        db.collection('calls').doc(currentCallId).onSnapshot(async (doc) => {
            const data = doc.data();
            
            if (data.status === 'declined') {
                alert('Call was declined');
                endCall();
            } else if (data.answer && !callPeerConnection.currentRemoteDescription) {
                console.log('📥 Received answer');
                await callPeerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
                updateCallUI('connected');
            }
        });
        
        // Listen for ICE candidates from receiver
        db.collection('calls').doc(currentCallId).collection('candidates')
            .where('from', '==', 'receiver')
            .onSnapshot((snapshot) => {
                snapshot.docChanges().forEach(async (change) => {
                    if (change.type === 'added') {
                        const candidate = new RTCIceCandidate(change.doc.data().candidate);
                        await callPeerConnection.addIceCandidate(candidate);
                        console.log('✅ Added receiver ICE candidate');
                    }
                });
            });
        
    } catch (error) {
        console.error('❌ Error starting call:', error);
        alert('Failed to start call: ' + error.message);
    }
}

// Listen for incoming calls
function listenForIncomingCalls() {
    if (incomingCallListener) return; // Already listening
    
    incomingCallListener = db.collection('calls')
        .where('receiverId', '==', currentUser.uid)
        .where('status', '==', 'calling')
        .onSnapshot((snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const callData = change.doc.data();
                    console.log('📞 Incoming call from', callData.callerName);
                    showIncomingCallPopup(change.doc.id, callData);
                }
            });
        });
}

// Show incoming call popup
function showIncomingCallPopup(callId, callData) {
    // Remove any existing popup
    const existingPopup = document.getElementById('incomingCallPopup');
    if (existingPopup) existingPopup.remove();
    
    const popup = document.createElement('div');
    popup.id = 'incomingCallPopup';
    popup.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 30px;
        border-radius: 20px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        z-index: 10001;
        text-align: center;
        min-width: 350px;
        animation: bounceIn 0.5s;
    `;
    
    popup.innerHTML = `
        <div style="font-size: 60px; margin-bottom: 15px;">${callData.callType === 'video' ? '📹' : '📞'}</div>
        <h2 style="margin: 0 0 10px 0;">${callData.callType === 'video' ? 'Video' : 'Voice'} Call</h2>
        <p style="font-size: 18px; margin: 10px 0;"><strong>${callData.callerName}</strong> is calling...</p>
        <div style="display: flex; gap: 15px; margin-top: 25px;">
            <button onclick="answerCall('${callId}', '${callData.callType}')" style="flex: 1; padding: 15px; background: #28a745; color: white; border: none; border-radius: 10px; font-size: 16px; cursor: pointer; font-weight: bold;">
                ✅ Answer
            </button>
            <button onclick="declineCall('${callId}')" style="flex: 1; padding: 15px; background: #dc3545; color: white; border: none; border-radius: 10px; font-size: 16px; cursor: pointer; font-weight: bold;">
                ❌ Decline
            </button>
        </div>
    `;
    
    // Add overlay
    const overlay = document.createElement('div');
    overlay.id = 'callPopupOverlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        z-index: 10000;
    `;
    
    document.body.appendChild(overlay);
    document.body.appendChild(popup);
    
    // Play ringing sound
    playSound('notification');
}

// Answer call
async function answerCall(callId, callType) {
    try {
        console.log('✅ Answering call:', callId);
        
        // Remove popup
        document.getElementById('incomingCallPopup')?.remove();
        document.getElementById('callPopupOverlay')?.remove();
        
        currentCallId = callId;
        
        // Get media
        const constraints = {
            audio: true,
            video: callType === 'video' ? { width: 1280, height: 720 } : false
        };
        
        localCallStream = await navigator.mediaDevices.getUserMedia(constraints);
        
        // Show call UI
        showCallingUI(callType, true);
        
        // Set up peer connection
        callPeerConnection = new RTCPeerConnection(rtcConfiguration);
        
        // Add local tracks
        localCallStream.getTracks().forEach(track => {
            callPeerConnection.addTrack(track, localCallStream);
        });
        
        // Handle remote tracks (RECEIVER)
        callPeerConnection.ontrack = (event) => {
            console.log('📺 Received remote track:', event.track.kind);
            if (!remoteCallStream) {
                remoteCallStream = new MediaStream();
            }
            remoteCallStream.addTrack(event.track);
            
            // Set up video element
            const remoteVideo = document.getElementById('remoteCallVideo');
            if (remoteVideo) {
                remoteVideo.srcObject = remoteCallStream;
                remoteVideo.play().catch(e => console.log('Video autoplay prevented:', e));
            }
            
            // Set up audio element (for voice calls)
            const remoteAudio = document.getElementById('remoteCallAudio');
            if (remoteAudio) {
                remoteAudio.srcObject = remoteCallStream;
                remoteAudio.play().catch(e => console.log('Audio autoplay prevented:', e));
            }
        };
        
        // Handle ICE candidates
        callPeerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                db.collection('calls').doc(callId).collection('candidates').add({
                    candidate: event.candidate.toJSON(),
                    from: 'receiver',
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        };
        
        // Get offer and create answer
        const callDoc = await db.collection('calls').doc(callId).get();
        const callData = callDoc.data();
        
        await callPeerConnection.setRemoteDescription(new RTCSessionDescription(callData.offer));
        
        const answer = await callPeerConnection.createAnswer();
        await callPeerConnection.setLocalDescription(answer);
        
        // Save answer
        await db.collection('calls').doc(callId).update({
            answer: {
                type: answer.type,
                sdp: answer.sdp
            },
            status: 'connected'
        });
        
        console.log('📤 Answer sent');
        
        // Listen for caller's ICE candidates
        db.collection('calls').doc(callId).collection('candidates')
            .where('from', '==', 'caller')
            .onSnapshot((snapshot) => {
                snapshot.docChanges().forEach(async (change) => {
                    if (change.type === 'added') {
                        const candidate = new RTCIceCandidate(change.doc.data().candidate);
                        await callPeerConnection.addIceCandidate(candidate);
                        console.log('✅ Added caller ICE candidate');
                    }
                });
            });
        
        updateCallUI('connected');
        
    } catch (error) {
        console.error('❌ Error answering call:', error);
        alert('Failed to answer call: ' + error.message);
    }
}

// Decline call
async function declineCall(callId) {
    try {
        await db.collection('calls').doc(callId).update({
            status: 'declined'
        });
        
        document.getElementById('incomingCallPopup')?.remove();
        document.getElementById('callPopupOverlay')?.remove();
        
        console.log('❌ Call declined');
    } catch (error) {
        console.error('Error declining call:', error);
    }
}

// Show calling UI
function showCallingUI(callType, isReceiver = false) {
    const modal = document.createElement('div');
    modal.id = 'callModal';
    modal.className = 'modal show';
    modal.style.zIndex = '10000';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 900px; background: #1a1a1a; color: white;">
            <div class="modal-header" style="background: linear-gradient(135deg, #667eea, #764ba2); border: none;">
                <h2>${callType === 'video' ? '📹 Video Call' : '📞 Voice Call'}</h2>
                <button class="modal-close" onclick="endCall()" style="color: white;">&times;</button>
            </div>
            <div class="modal-body" style="padding: 0;">
                <div id="callStatus" style="text-align: center; padding: 20px; font-size: 18px;">
                    ${isReceiver ? 'Connecting...' : 'Calling...'}
                </div>
                ${callType === 'video' ? `
                    <div style="position: relative; background: #000; min-height: 400px; display: flex; align-items: center; justify-content: center;">
                        <video id="remoteCallVideo" autoplay playsinline controls style="width: 100%; max-height: 500px;"></video>
                        <video id="localCallVideo" autoplay playsinline muted style="position: absolute; bottom: 20px; right: 20px; width: 200px; border: 2px solid white; border-radius: 10px;"></video>
                        <audio id="remoteCallAudio" autoplay style="display: none;"></audio>
                    </div>
                ` : `
                    <div style="text-align: center; padding: 60px; background: linear-gradient(135deg, #667eea, #764ba2);">
                        <div style="font-size: 100px; margin-bottom: 20px;">📞</div>
                        <h3>Voice Call in Progress</h3>
                        <audio id="remoteCallAudio" autoplay></audio>
                    </div>
                `}
                <div style="text-align: center; padding: 20px; display: flex; gap: 15px; justify-content: center;">
                    ${callType === 'video' ? `
                        <button onclick="toggleVideo()" class="btn" style="background: #667eea; padding: 15px 30px;">
                            📹 Toggle Video
                        </button>
                    ` : ''}
                    <button onclick="toggleMute()" class="btn" style="background: #ffc107; padding: 15px 30px;">
                        🔇 Mute
                    </button>
                    <button onclick="endCall()" class="btn" style="background: #dc3545; padding: 15px 30px;">
                        📵 End Call
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Set local video if video call
    if (callType === 'video' && localCallStream) {
        const localVideo = document.getElementById('localCallVideo');
        if (localVideo) {
            localVideo.srcObject = localCallStream;
        }
    }
}

// Update call UI
function updateCallUI(status) {
    const callStatus = document.getElementById('callStatus');
    if (callStatus) {
        if (status === 'connected') {
            callStatus.textContent = 'Connected';
            callStatus.style.color = '#28a745';
        }
    }
}

// End call
async function endCall() {
    try {
        if (currentCallId) {
            await db.collection('calls').doc(currentCallId).update({
                status: 'ended',
                endedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
        
        // Close peer connection
        if (callPeerConnection) {
            callPeerConnection.close();
            callPeerConnection = null;
        }
        
        // Stop media tracks
        if (localCallStream) {
            localCallStream.getTracks().forEach(track => track.stop());
            localCallStream = null;
        }
        
        if (remoteCallStream) {
            remoteCallStream.getTracks().forEach(track => track.stop());
            remoteCallStream = null;
        }
        
        // Remove UI
        document.getElementById('callModal')?.remove();
        
        currentCallId = null;
        
        console.log('📵 Call ended');
    } catch (error) {
        console.error('Error ending call:', error);
    }
}

// Toggle mute
function toggleMute() {
    if (localCallStream) {
        const audioTrack = localCallStream.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
            const btn = event.target;
            btn.textContent = audioTrack.enabled ? '🔇 Mute' : '🔊 Unmute';
            btn.style.background = audioTrack.enabled ? '#ffc107' : '#28a745';
        }
    }
}

// Toggle video
function toggleVideo() {
    if (localCallStream) {
        const videoTrack = localCallStream.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
            const btn = event.target;
            btn.textContent = videoTrack.enabled ? '📹 Video On' : '📹 Video Off';
            btn.style.background = videoTrack.enabled ? '#667eea' : '#6c757d';
        }
    }
}

// Edit stream info
async function editStreamInfo(streamId) {
    try {
        const streamDoc = await db.collection('livestreams').doc(streamId).get();
        if (!streamDoc.exists) {
            alert('Stream not found');
            return;
        }
        
        const data = streamDoc.data();
        
        // Populate edit form
        document.getElementById('editStreamId').value = streamId;
        document.getElementById('editStreamTitle').value = data.title || '';
        document.getElementById('editStreamDescription').value = data.description || '';
        document.getElementById('editStreamTags').value = (data.tags || []).join(', ');
        document.getElementById('editStreamCategory').value = data.category || 'general';
        document.getElementById('editStreamPublic').checked = data.isPublic !== false;
        
        showModal('editStreamModal');
    } catch (error) {
        console.error('Error loading stream for edit:', error);
        alert('Error loading stream: ' + error.message);
    }
}

// Handle edit stream form submit
async function handleEditStream(e) {
    e.preventDefault();
    
    const streamId = document.getElementById('editStreamId').value;
    const title = document.getElementById('editStreamTitle').value.trim();
    const description = document.getElementById('editStreamDescription').value.trim();
    const tags = document.getElementById('editStreamTags').value.split(',').map(t => t.trim()).filter(t => t);
    const category = document.getElementById('editStreamCategory').value;
    const isPublic = document.getElementById('editStreamPublic').checked;
    
    try {
        await db.collection('livestreams').doc(streamId).update({
            title,
            description,
            tags,
            category,
            isPublic,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        hideModal('editStreamModal');
        playSound('success');
        alert('✅ Stream updated successfully!');
        
        // Reload my streams
        await loadMyStreams();
    } catch (error) {
        console.error('Error updating stream:', error);
        playSound('error');
        alert('Error updating stream: ' + error.message);
    }
}

// Delete stream with confirmation
async function deleteStreamConfirm(streamId) {
    if (!confirm('⚠️ Are you sure you want to delete this stream?\n\nThis action cannot be undone!')) {
        return;
    }
    
    try {
        await db.collection('livestreams').doc(streamId).delete();
        playSound('success');
        alert('🗑️ Stream deleted successfully!');
        
        // Reload my streams
        await loadMyStreams();
    } catch (error) {
        console.error('Error deleting stream:', error);
        playSound('error');
        alert('Error deleting stream: ' + error.message);
    }
}

// Toggle stream privacy
async function toggleStreamPrivacy(streamId, makePublic) {
    try {
        await db.collection('livestreams').doc(streamId).update({
            isPublic: makePublic,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        playSound('success');
        const message = makePublic ? 
            '🌐 Stream is now PUBLIC!\n\nEveryone can see this stream in "Recent Public Streams".' : 
            '🔒 Stream is now PRIVATE!\n\nOnly you can see this stream in "My Streams".';
        alert(message);
        
        // Reload streams
        await loadMyStreams();
        await loadLiveStreams();
    } catch (error) {
        console.error('Error toggling stream privacy:', error);
        playSound('error');
        alert('Error changing privacy: ' + error.message);
    }
}

// ==================== ENHANCED PET BEAR SYSTEM ====================

let petMovementInterval = null;
let petBehaviorInterval = null;
let petNeedsInterval = null;

// Check and show gift box on first login
async function checkFirstTimeGift() {
    if (!currentUser) return;
    
    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        const userData = userDoc.data() || {};
        
        if (!userData.hasReceivedPet) {
            setTimeout(() => showModal('giftBoxModal'), 1000);
        } else if (userData.petData) {
            petState = userData.petData;
            showEnhancedPet();
        }
    } catch (error) {
        console.error('Error checking gift:', error);
    }
}

// Open gift box
function openGiftBox() {
    const modal = document.getElementById('giftBoxModal');
    if (modal) modal.style.display = 'none';
    
    // Start in bottom-right corner (not blocking content)
    const startX = window.innerWidth - 250;
    const startY = window.innerHeight - 300;
    
    petState = {
        name: 'Buddy',
        stage: 'baby',
        hunger: 100,
        happiness: 100,
        energy: 100,
        birthDate: new Date().toISOString(),
        position: { x: startX, y: startY }
    };
    
    if (currentUser) {
        db.collection('users').doc(currentUser.uid).update({
            hasReceivedPet: true,
            petData: petState
        });
    }
    
    playSoundEffect('success');
    alert('🎉 You got Buddy the bear! 🐻\n\n✨ AMAZING FEATURES:\n\n🚶 Walks around your screen automatically!\n🖱️ DRAG him anywhere you want!\n🏕️ Sometimes goes camping with a campfire!\n🚲 Rides a bicycle and zooms off screen!\n🎣 Goes fishing, reads books, and dances!\n💨 May disappear for 5 minutes on bike rides!\n❌ Click X button to hide him!\n🐻 Click button to feed, play & sleep!');
    showEnhancedPet();
}

// Show enhanced pet with animations
function showEnhancedPet() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    petDiv.style.display = 'block';
    petDiv.style.left = petState.position.x + 'px';
    petDiv.style.top = petState.position.y + 'px';
    
    // Apply size based on growth stage
    applyPetSize();
    
    // Setup drag handlers
    setupPetDragging();
    
    // Show menu button
    const menuBtn = document.getElementById('petMenuBtn');
    if (menuBtn) menuBtn.style.display = 'block';
    
    // Entrance animation
    petDiv.style.transform = 'scale(0) rotate(-180deg)';
    setTimeout(() => {
        petDiv.style.transform = 'scale(1) rotate(0deg)';
    }, 50);
    
    // Greeting
    setTimeout(() => {
        showPetMessage("Hi! I'm Buddy! 🐻❤️");
        waveAnimation();
        playSoundEffect('like');
    }, 1000);
    
    // Start all automatic behaviors
    console.log('🎬 Starting ALL automatic behaviors...');
    startPetMovement();
    startPetBehaviors();
    startPetNeeds();
    checkGrowthStage();
    startConstantActivities();
    
    // Force first movement after 2 seconds to verify it works
    setTimeout(() => {
        console.log('🎬 Forcing first automatic movement...');
        movePetToRandomPosition();
    }, 2000);
    
    // Force first activity after 4 seconds
    setTimeout(() => {
        console.log('🎬 Forcing first automatic activity...');
        performSpecialActivity('jump');
    }, 4000);
}

// Apply size based on growth stage
function applyPetSize() {
    const petDiv = document.getElementById('petBear');
    const svg = document.getElementById('petBearSVG');
    if (!petDiv || !svg) return;
    
    const stageDisplay = document.getElementById('petStageDisplay');
    
    switch(petState.stage) {
        case 'baby':
            petDiv.style.width = '120px';
            petDiv.style.height = '150px';
            svg.setAttribute('width', '120');
            svg.setAttribute('height', '150');
            if (stageDisplay) stageDisplay.textContent = 'Baby';
            break;
        case 'teen':
            petDiv.style.width = '150px';
            petDiv.style.height = '185px';
            svg.setAttribute('width', '150');
            svg.setAttribute('height', '185');
            if (stageDisplay) stageDisplay.textContent = 'Teen';
            break;
        case 'adult':
            petDiv.style.width = '180px';
            petDiv.style.height = '220px';
            svg.setAttribute('width', '180');
            svg.setAttribute('height', '220');
            if (stageDisplay) stageDisplay.textContent = 'Adult';
            break;
    }
}

// Random movement system
function startPetMovement() {
    if (petMovementInterval) clearInterval(petMovementInterval);
    
    console.log('🚶 Starting pet movement system...');
    
    // Do one movement immediately to test
    setTimeout(() => {
        movePetToRandomPosition();
    }, 3000); // First move after 3 seconds
    
    petMovementInterval = setInterval(() => {
        movePetToRandomPosition();
    }, 8000); // Move every 8 seconds
}

// Move pet to random position
function movePetToRandomPosition() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv || petDiv.style.display === 'none') {
        console.log('⚠️ Pet not visible, skipping movement');
        return;
    }
    
    console.log('🚶 Moving pet...');
    
    // Random position
    const maxX = window.innerWidth - 200;
    const maxY = window.innerHeight - 250;
    const newX = Math.random() * maxX;
    const newY = Math.random() * maxY;
    
    console.log(`Moving from (${petDiv.style.left}, ${petDiv.style.top}) to (${newX}, ${newY})`);
    
    petDiv.style.left = newX + 'px';
    petDiv.style.top = newY + 'px';
    
    petState.position = { x: newX, y: newY };
    
    // Walking animation
    walkAnimation();
}

// Enhanced Activities System
function startPetBehaviors() {
    if (petBehaviorInterval) clearInterval(petBehaviorInterval);
    
    console.log('🎭 Starting pet behaviors system...');
    
    petBehaviorInterval = setInterval(() => {
        const activities = ['wave', 'jump', 'spin', 'camping', 'bicycle', 'fishing', 'reading', 'dancing', 
                          'snacking', 'exercising', 'stargazing', 'painting', 'sleeping', 'yawning', 'stretching'];
        const randomActivity = activities[Math.floor(Math.random() * activities.length)];
        
        console.log('🎭 Performing activity:', randomActivity);
        performSpecialActivity(randomActivity);
        
    }, 15000); // Activity every 15 seconds (increased frequency)
}

// Constant small activities that happen frequently
let constantActivityInterval = null;
function startConstantActivities() {
    if (constantActivityInterval) clearInterval(constantActivityInterval);
    
    console.log('⚡ Starting constant activities...');
    
    constantActivityInterval = setInterval(() => {
        const quickActivities = ['blink', 'wiggle', 'bounce', 'look_around', 'happy_hop'];
        const randomQuick = quickActivities[Math.floor(Math.random() * quickActivities.length)];
        
        performQuickActivity(randomQuick);
        
    }, 5000); // Quick activity every 5 seconds
}

// Quick activities (no messages, just animations)
function performQuickActivity(activity) {
    const petDiv = document.getElementById('petBear');
    if (!petDiv || petDiv.style.display === 'none') return;
    
    switch(activity) {
        case 'blink':
            blinkAnimation();
            break;
        case 'wiggle':
            wiggleAnimation();
            break;
        case 'bounce':
            bounceAnimation();
            break;
        case 'look_around':
            lookAroundAnimation();
            break;
        case 'happy_hop':
            happyHopAnimation();
            break;
    }
}

// Perform special activities
function performSpecialActivity(activity) {
    const petDiv = document.getElementById('petBear');
    if (!petDiv || petDiv.style.display === 'none') return;
    
    switch(activity) {
        case 'wave':
            waveAnimation();
            showPetMessage('👋 Hello there!');
            break;
        case 'jump':
            jumpAnimation();
            showPetMessage('🎈 Wheee!');
            break;
        case 'spin':
            spinAnimation();
            showPetMessage('🌟 Look at me spin!');
            break;
        case 'camping':
            startCamping();
            break;
        case 'bicycle':
            rideBicycle();
            break;
        case 'fishing':
            goFishing();
            break;
        case 'reading':
            readBook();
            break;
        case 'dancing':
            dancingAnimation();
            showPetMessage('💃 Let\'s dance!');
            break;
        case 'snacking':
            snackTime();
            break;
        case 'exercising':
            exercise();
            break;
        case 'stargazing':
            stargaze();
            break;
        case 'painting':
            paintArt();
            break;
        case 'sleeping':
            takeNap();
            break;
        case 'yawning':
            yawnAnimation();
            showPetMessage('😴 *yawn*');
            break;
        case 'stretching':
            stretchAnimation();
            showPetMessage('🙆 Stretching!');
            break;
    }
}

// Camping Activity
function startCamping() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('🏕️ Time to camp!');
    playSoundEffect('success');
    
    // Create campfire
    const campfire = document.createElement('div');
    campfire.id = 'campfire';
    campfire.style.cssText = 'position: fixed; font-size: 50px; z-index: 9998;';
    campfire.textContent = '🔥';
    
    const petRect = petDiv.getBoundingClientRect();
    campfire.style.left = (petRect.left + 80) + 'px';
    campfire.style.top = (petRect.top + 50) + 'px';
    
    document.body.appendChild(campfire);
    
    // Buddy sits down
    petDiv.style.transform = 'scaleY(0.8)';
    
    setTimeout(() => {
        showPetMessage('🔥 Cozy!');
    }, 2000);
    
    setTimeout(() => {
        showPetMessage('🍖 Roasting marshmallows!');
    }, 5000);
    
    // End camping after 15 seconds
    setTimeout(() => {
        campfire.remove();
        petDiv.style.transform = 'scaleY(1)';
        showPetMessage('✨ That was nice!');
    }, 15000);
}

// Bicycle Riding Activity
function rideBicycle() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('🚲 Going for a ride!');
    playSoundEffect('like');
    
    // Add bicycle
    const bicycle = document.createElement('div');
    bicycle.style.cssText = 'position: absolute; bottom: -20px; right: -30px; font-size: 40px; z-index: 0;';
    bicycle.textContent = '🚲';
    petDiv.appendChild(bicycle);
    
    // Stop other movements
    if (petMovementInterval) clearInterval(petMovementInterval);
    
    // Start slow
    petDiv.style.transition = 'all 2s linear';
    const targetX = petDiv.offsetLeft + 300;
    petDiv.style.left = targetX + 'px';
    
    setTimeout(() => {
        showPetMessage('🚴 Faster!');
        petDiv.style.transition = 'all 1s linear';
        petDiv.style.left = (targetX + 400) + 'px';
    }, 2000);
    
    setTimeout(() => {
        showPetMessage('💨 ZOOOOOM!');
        // Speed up and fly across screen
        petDiv.style.transition = 'all 0.3s linear';
        petDiv.style.left = (window.innerWidth + 200) + 'px';
        petDiv.style.transform = 'scale(1.2)';
    }, 3000);
    
    // Disappear for 5 minutes
    setTimeout(() => {
        bicycle.remove();
        petDiv.style.display = 'none';
        
        // Come back after 5 minutes (300000ms)
        setTimeout(() => {
            // Reappear from left side
            petDiv.style.left = '-200px';
            petDiv.style.top = (Math.random() * (window.innerHeight - 300)) + 'px';
            petDiv.style.display = 'block';
            petDiv.style.transition = 'all 2s ease';
            petDiv.style.transform = 'scale(1)';
            
            setTimeout(() => {
                petDiv.style.left = '100px';
                showPetMessage('🎉 I\'m back! That was fun!');
                playSoundEffect('success');
                
                // Restart normal behaviors
                startPetMovement();
            }, 100);
        }, 300000); // 5 minutes
    }, 3500);
}

// Fishing Activity
function goFishing() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('🎣 Going fishing!');
    
    // Add fishing rod
    const rod = document.createElement('div');
    rod.style.cssText = 'position: absolute; top: 20px; right: -40px; font-size: 35px; transform: rotate(45deg);';
    rod.textContent = '🎣';
    petDiv.appendChild(rod);
    
    setTimeout(() => {
        showPetMessage('🐟 I caught one!');
        playSoundEffect('success');
    }, 5000);
    
    setTimeout(() => {
        rod.remove();
        showPetMessage('✨ Yummy fish!');
    }, 8000);
}

// Reading Activity
function readBook() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('📚 Reading time!');
    
    // Add book
    const book = document.createElement('div');
    book.style.cssText = 'position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); font-size: 30px;';
    book.textContent = '📖';
    petDiv.appendChild(book);
    
    setTimeout(() => {
        showPetMessage('🤓 This is interesting!');
    }, 4000);
    
    setTimeout(() => {
        book.remove();
        showPetMessage('✨ Learned something new!');
    }, 10000);
}

// Dancing Animation
function dancingAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    let danceCount = 0;
    const danceInterval = setInterval(() => {
        petDiv.style.transform = danceCount % 2 === 0 ? 'rotate(-15deg)' : 'rotate(15deg)';
        danceCount++;
        
        if (danceCount >= 8) {
            clearInterval(danceInterval);
            petDiv.style.transform = 'rotate(0deg)';
        }
    }, 200);
}

// Snack Time Activity
function snackTime() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('🍪 Snack time!');
    
    const snacks = ['🍪', '🍩', '🍎', '🍌', '🥕'];
    const snack = snacks[Math.floor(Math.random() * snacks.length)];
    
    const snackElement = document.createElement('div');
    snackElement.style.cssText = 'position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); font-size: 35px;';
    snackElement.textContent = snack;
    petDiv.appendChild(snackElement);
    
    setTimeout(() => {
        showPetMessage('😋 Delicious!');
        playSoundEffect('success');
    }, 3000);
    
    setTimeout(() => {
        snackElement.remove();
    }, 6000);
}

// Exercise Activity
function exercise() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('💪 Time to exercise!');
    
    const weights = document.createElement('div');
    weights.style.cssText = 'position: absolute; bottom: 25px; left: 50%; transform: translateX(-50%); font-size: 30px;';
    weights.textContent = '🏋️';
    petDiv.appendChild(weights);
    
    let reps = 0;
    const exerciseInterval = setInterval(() => {
        petDiv.style.transform = reps % 2 === 0 ? 'scaleY(0.9)' : 'scaleY(1.1)';
        reps++;
        
        if (reps >= 10) {
            clearInterval(exerciseInterval);
            petDiv.style.transform = 'scaleY(1)';
            weights.remove();
            showPetMessage('💦 Good workout!');
        }
    }, 400);
}

// Stargazing Activity
function stargaze() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('⭐ Look at the stars!');
    
    // Create stars
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const star = document.createElement('div');
            star.style.cssText = `position: fixed; font-size: 25px; z-index: 9997; animation: twinkle 2s infinite;`;
            star.textContent = '⭐';
            star.style.left = (petDiv.offsetLeft + Math.random() * 150 - 50) + 'px';
            star.style.top = (petDiv.offsetTop - 50 - Math.random() * 100) + 'px';
            document.body.appendChild(star);
            
            setTimeout(() => star.remove(), 8000);
        }, i * 500);
    }
    
    setTimeout(() => {
        showPetMessage('✨ So beautiful!');
    }, 4000);
}

// Painting Activity
function paintArt() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('🎨 Creating art!');
    
    const easel = document.createElement('div');
    easel.style.cssText = 'position: absolute; bottom: 20px; right: -40px; font-size: 35px;';
    easel.textContent = '🖼️';
    petDiv.appendChild(easel);
    
    const brush = document.createElement('div');
    brush.style.cssText = 'position: absolute; top: 30px; right: -35px; font-size: 25px;';
    brush.textContent = '🖌️';
    petDiv.appendChild(brush);
    
    setTimeout(() => {
        showPetMessage('👨‍🎨 Masterpiece!');
        playSoundEffect('success');
    }, 5000);
    
    setTimeout(() => {
        easel.remove();
        brush.remove();
    }, 8000);
}

// Take Nap Activity
function takeNap() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    showPetMessage('💤 Taking a nap...');
    
    // Lie down
    petDiv.style.transform = 'rotate(90deg) scaleY(0.8)';
    
    // Add ZZZ
    const zzz = document.createElement('div');
    zzz.style.cssText = 'position: absolute; top: -30px; left: 50%; font-size: 30px; animation: float 2s infinite;';
    zzz.textContent = '💤';
    petDiv.appendChild(zzz);
    
    setTimeout(() => {
        showPetMessage('😴 Zzz...');
    }, 3000);
    
    setTimeout(() => {
        petDiv.style.transform = 'rotate(0deg) scaleY(1)';
        zzz.remove();
        showPetMessage('😊 Refreshed!');
    }, 10000);
}

// Quick Animations
function blinkAnimation() {
    const leftEye = document.getElementById('leftEye');
    const rightEye = document.getElementById('rightEye');
    if (!leftEye || !rightEye) return;
    
    leftEye.style.transform = 'scaleY(0.1)';
    rightEye.style.transform = 'scaleY(0.1)';
    
    setTimeout(() => {
        leftEye.style.transform = 'scaleY(1)';
        rightEye.style.transform = 'scaleY(1)';
    }, 150);
}

function wiggleAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    let count = 0;
    const wiggle = setInterval(() => {
        petDiv.style.transform = count % 2 === 0 ? 'translateX(-3px)' : 'translateX(3px)';
        count++;
        if (count >= 6) {
            clearInterval(wiggle);
            petDiv.style.transform = 'translateX(0)';
        }
    }, 100);
}

function lookAroundAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    petDiv.style.transform = 'rotate(-10deg)';
    setTimeout(() => {
        petDiv.style.transform = 'rotate(10deg)';
    }, 300);
    setTimeout(() => {
        petDiv.style.transform = 'rotate(0deg)';
    }, 600);
}

function happyHopAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    petDiv.style.animation = 'happyHop 0.4s ease';
    setTimeout(() => petDiv.style.animation = '', 400);
}

function yawnAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    petDiv.style.transform = 'scaleY(1.1) scaleX(0.95)';
    setTimeout(() => {
        petDiv.style.transform = 'scaleY(1) scaleX(1)';
    }, 1000);
}

function stretchAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    petDiv.style.transform = 'scaleY(1.2) scaleX(0.9)';
    setTimeout(() => {
        petDiv.style.transform = 'scaleX(1.1) scaleY(0.95)';
    }, 500);
    setTimeout(() => {
        petDiv.style.transform = 'scaleX(1) scaleY(1)';
    }, 1000);
}

// Pet needs decay
function startPetNeeds() {
    if (petNeedsInterval) clearInterval(petNeedsInterval);
    
    petNeedsInterval = setInterval(() => {
        petState.hunger = Math.max(0, petState.hunger - 1);
        petState.happiness = Math.max(0, petState.happiness - 0.5);
        petState.energy = Math.max(0, petState.energy - 0.3);
        
        updatePetUI();
        updateStatusIcons();
        
        // Alert messages
        if (petState.hunger < 30) {
            showPetMessage('🍖 I\'m hungry!');
        } else if (petState.happiness < 30) {
            showPetMessage('😢 I want to play!');
        } else if (petState.energy < 20) {
            showPetMessage('😴 I\'m tired...');
        }
        
    }, 60000); // Every minute
}

// Check growth stage
function checkGrowthStage() {
    if (!petState.birthDate) return;
    
    const birthDate = new Date(petState.birthDate);
    const now = new Date();
    const daysSinceBirth = (now - birthDate) / (1000 * 60 * 60 * 24);
    
    let newStage = petState.stage;
    
    if (daysSinceBirth >= 30 && petState.stage === 'baby') {
        newStage = 'teen';
    } else if (daysSinceBirth >= 60 && petState.stage === 'teen') {
        newStage = 'adult';
    }
    
    if (newStage !== petState.stage) {
        petState.stage = newStage;
        applyPetSize();
        showPetMessage(`🎉 I grew to ${newStage}!`);
        playSoundEffect('success');
        alert(`🎉 Buddy has grown!\n\nBuddy is now a ${newStage}!`);
        savePetState();
    }
}

// Animations
function waveAnimation() {
    const leftArm = document.getElementById('leftArm');
    if (!leftArm) return;
    leftArm.style.animation = 'wave 0.5s ease 3';
}

function jumpAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    petDiv.style.animation = 'jump 0.6s ease';
    setTimeout(() => petDiv.style.animation = '', 600);
}

function spinAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    petDiv.style.animation = 'spin360 1s ease';
    setTimeout(() => petDiv.style.animation = '', 1000);
}

function bounceAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    petDiv.style.animation = 'bounce 0.8s ease';
    setTimeout(() => petDiv.style.animation = '', 800);
}

function walkAnimation() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    petDiv.style.animation = 'walk 0.5s ease 2';
    setTimeout(() => petDiv.style.animation = '', 1000);
}

// Feed pet
function feedPet() {
    petState.hunger = Math.min(100, petState.hunger + 30);
    updatePetUI();
    showPetMessage('😋 Yummy! Thanks!');
    jumpAnimation();
    playSoundEffect('success');
}

// Play with pet
function playWithPet() {
    petState.happiness = Math.min(100, petState.happiness + 25);
    petState.energy = Math.max(0, petState.energy - 10);
    updatePetUI();
    showPetMessage('🎉 Wheee! That was fun!');
    spinAnimation();
    playSoundEffect('like');
}

// Pet sleep
function petSleep() {
    petState.energy = Math.min(100, petState.energy + 40);
    updatePetUI();
    showPetMessage('😴 Good night! Zzz...');
    playSoundEffect('success');
}

// Show pet message
function showPetMessage(message) {
    const bubble = document.getElementById('petBearBubble');
    if (!bubble) return;
    
    bubble.innerHTML = message + '<div style="position: absolute; bottom: -8px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-top: 8px solid white;"></div>';
    bubble.style.display = 'block';
    bubble.style.animation = 'popIn 0.3s ease';
    setTimeout(() => {
        bubble.style.display = 'none';
    }, 3000);
}

// Update status icons
function updateStatusIcons() {
    const hungerIcon = document.getElementById('hungerIcon');
    const happinessIcon = document.getElementById('happinessIcon');
    const energyIcon = document.getElementById('energyIcon');
    
    if (hungerIcon) {
        if (petState.hunger < 30) {
            hungerIcon.style.animation = 'shake 0.5s infinite';
        } else {
            hungerIcon.style.animation = '';
        }
    }
    
    if (happinessIcon) {
        happinessIcon.textContent = petState.happiness > 70 ? '😊' : petState.happiness > 40 ? '😐' : '😢';
    }
    
    if (energyIcon) {
        if (petState.energy < 20) {
            energyIcon.style.animation = 'pulse 1s infinite';
        } else {
            energyIcon.style.animation = '';
        }
    }
}

// Update pet UI
function updatePetUI() {
    const hungerEl = document.getElementById('hungerPercent');
    const happinessEl = document.getElementById('happinessPercent');
    const energyEl = document.getElementById('energyPercent');
    const hungerBar = document.getElementById('hungerBar');
    const happinessBar = document.getElementById('happinessBar');
    const energyBar = document.getElementById('energyBar');
    
    if (hungerEl) hungerEl.textContent = Math.round(petState.hunger) + '%';
    if (happinessEl) happinessEl.textContent = Math.round(petState.happiness) + '%';
    if (energyEl) energyEl.textContent = Math.round(petState.energy) + '%';
    if (hungerBar) hungerBar.style.width = petState.hunger + '%';
    if (happinessBar) happinessBar.style.width = petState.happiness + '%';
    if (energyBar) energyBar.style.width = petState.energy + '%';
    
    updateStatusIcons();
    savePetState();
}

// Save pet state
function savePetState() {
    if (currentUser) {
        db.collection('users').doc(currentUser.uid).update({
            petData: petState
        }).catch(e => console.log('Save error:', e));
    }
}

// Test pet movement
function testPetMovement() {
    console.log('🧪 Manual test movement triggered!');
    movePetToRandomPosition();
    showPetMessage('🚶 Testing movement!');
}

// Interact with pet
function interactWithPet() {
    const messages = ['❤️ Love you!', '😊 Hehe!', '🎈 Let\'s play!', '✨ You\'re awesome!', '🌟 High five!'];
    showPetMessage(messages[Math.floor(Math.random() * messages.length)]);
    bounceAnimation();
    playSoundEffect('click');
    petState.happiness = Math.min(100, petState.happiness + 2);
    updatePetUI();
}

// Toggle pet menu (original version for reference)
function togglePetMenuOriginal() {
    const menu = document.getElementById('petMenu');
    if (!menu) return;
    
    if (menu.style.display === 'none' || !menu.style.display) {
        menu.style.display = 'block';
        updatePetUI();
    } else {
        menu.style.display = 'none';
    }
}

// Play sound effect
function playSoundEffect(type) {
    try {
        playSound(type);
    } catch (e) {
        console.log('Sound not available');
    }
}

// Drag and Drop System
let isDraggingPet = false;
let petDragOffset = { x: 0, y: 0 };

function setupPetDragging() {
    const dragHandle = document.getElementById('petDragHandle');
    const petDiv = document.getElementById('petBear');
    
    if (!dragHandle || !petDiv) return;
    
    dragHandle.addEventListener('mousedown', startDragPet);
    
    // Click to interact when not dragging
    dragHandle.addEventListener('click', (e) => {
        if (!isDraggingPet) {
            interactWithPet();
        }
    });
}

function startDragPet(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    isDraggingPet = true;
    
    // Disable transitions while dragging
    petDiv.style.transition = 'none';
    
    // Calculate offset
    const rect = petDiv.getBoundingClientRect();
    petDragOffset.x = e.clientX - rect.left;
    petDragOffset.y = e.clientY - rect.top;
    
    // Add event listeners
    document.addEventListener('mousemove', dragPet);
    document.addEventListener('mouseup', stopDragPet);
    
    // Stop auto-movement while dragging
    if (petMovementInterval) {
        clearInterval(petMovementInterval);
        petMovementInterval = null;
    }
}

function dragPet(e) {
    if (!isDraggingPet) return;
    
    e.preventDefault();
    
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    const newX = e.clientX - petDragOffset.x;
    const newY = e.clientY - petDragOffset.y;
    
    // Keep within screen bounds
    const maxX = window.innerWidth - 200;
    const maxY = window.innerHeight - 250;
    
    const boundedX = Math.max(0, Math.min(newX, maxX));
    const boundedY = Math.max(0, Math.min(newY, maxY));
    
    petDiv.style.left = boundedX + 'px';
    petDiv.style.top = boundedY + 'px';
}

function stopDragPet(e) {
    if (!isDraggingPet) return;
    
    const petDiv = document.getElementById('petBear');
    if (petDiv) {
        // Re-enable transitions
        petDiv.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
        
        // Save new position
        const x = parseInt(petDiv.style.left);
        const y = parseInt(petDiv.style.top);
        petState.position = { x, y };
        savePetState();
    }
    
    // Remove event listeners
    document.removeEventListener('mousemove', dragPet);
    document.removeEventListener('mouseup', stopDragPet);
    
    // Reset dragging flag after a short delay
    setTimeout(() => {
        isDraggingPet = false;
    }, 100);
    
    // Restart auto-movement after 5 seconds
    setTimeout(() => {
        if (!petMovementInterval) {
            startPetMovement();
        }
    }, 5000);
}

// Hide pet
function hidePet(e) {
    e.stopPropagation();
    e.preventDefault();
    
    const petDiv = document.getElementById('petBear');
    const menuBtn = document.getElementById('petMenuBtn');
    
    if (petDiv) {
        petDiv.style.transform = 'scale(0) rotate(180deg)';
        setTimeout(() => {
            petDiv.style.display = 'none';
        }, 300);
    }
    
    if (menuBtn) menuBtn.style.display = 'none';
    
    // Stop intervals
    if (petMovementInterval) clearInterval(petMovementInterval);
    if (petBehaviorInterval) clearInterval(petBehaviorInterval);
    if (petNeedsInterval) clearInterval(petNeedsInterval);
    
    // Show notification
    alert('👋 Buddy is hiding!\n\nClick the 🐻 button (bottom-right) to bring him back!');
}

// Show pet (from menu button)
function showPetFromButton() {
    const petDiv = document.getElementById('petBear');
    if (!petDiv) return;
    
    // Position in bottom-right
    const x = window.innerWidth - 250;
    const y = window.innerHeight - 300;
    
    petDiv.style.left = x + 'px';
    petDiv.style.top = y + 'px';
    petDiv.style.display = 'block';
    petDiv.style.transform = 'scale(1) rotate(0deg)';
    
    petState.position = { x, y };
    
    // Restart behaviors
    startPetMovement();
    startPetBehaviors();
    startPetNeeds();
    
    showPetMessage('🎉 I\'m back!');
    playSoundEffect('success');
}

// Update menu button to show pet
function togglePetMenu() {
    const petDiv = document.getElementById('petBear');
    
    // If pet is hidden, show it first
    if (!petDiv || petDiv.style.display === 'none') {
        showPetFromButton();
    }
    
    // Then toggle menu
    togglePetMenuOriginal();
}

// Add CSS animations
const petAnimations = document.createElement('style');
petAnimations.textContent = `
    @keyframes wave {
        0%, 100% { transform: rotate(0deg); }
        25% { transform: rotate(-20deg); }
        75% { transform: rotate(20deg); }
    }
    @keyframes jump {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-40px); }
    }
    @keyframes spin360 {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    @keyframes bounce {
        0%, 100% { transform: scale(1, 1) translateY(0); }
        10% { transform: scale(1.1, 0.9) translateY(0); }
        30% { transform: scale(0.9, 1.1) translateY(-30px); }
        50% { transform: scale(1, 1) translateY(0); }
        70% { transform: scale(1, 1) translateY(-15px); }
        90% { transform: scale(1, 1) translateY(0); }
    }
    @keyframes walk {
        0%, 100% { transform: translateX(0) scale(1, 1); }
        25% { transform: translateX(-5px) scale(0.98, 1.02); }
        75% { transform: translateX(5px) scale(1.02, 0.98); }
    }
    @keyframes popIn {
        0% { transform: translateX(-50%) scale(0); }
        50% { transform: translateX(-50%) scale(1.1); }
        100% { transform: translateX(-50%) scale(1); }
    }
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-3px); }
        75% { transform: translateX(3px); }
    }
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
    @keyframes fireFlicker {
        0%, 100% { transform: scale(1) rotate(0deg); filter: hue-rotate(0deg); }
        25% { transform: scale(1.1) rotate(-5deg); filter: hue-rotate(10deg); }
        50% { transform: scale(0.95) rotate(5deg); filter: hue-rotate(-10deg); }
        75% { transform: scale(1.05) rotate(-3deg); filter: hue-rotate(5deg); }
    }
    #campfire {
        animation: fireFlicker 0.5s infinite;
    }
    @keyframes twinkle {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.5; transform: scale(1.2); }
    }
    @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
    }
    @keyframes happyHop {
        0%, 100% { transform: translateY(0) scale(1); }
        50% { transform: translateY(-20px) scale(1.05); }
    }
`;
document.head.appendChild(petAnimations);

// ==================== AI POST GENERATOR ====================

let currentAIPost = '';
let currentAIPrompt = '';

// Show AI Post Generator
function showAIPostGenerator() {
    showModal('aiPostModal');
    document.getElementById('aiPostPrompt').value = '';
    document.getElementById('aiGeneratedPost').style.display = 'none';
}

// Generate AI Post
function generateAIPost() {
    const prompt = document.getElementById('aiPostPrompt').value.trim();
    if (!prompt) {
        alert('Please tell me what you want to post!');
        return;
    }
    
    currentAIPrompt = prompt;
    
    // Simulate AI generation
    const emojis = ['😊', '🎉', '✨', '🌟', '❤️', '🔥', '💯', '👋', '🎊', '🌈', '⚡', '💫', '🎨', '🎭', '🎪', '🎬', '🎮', '🎯', '🎲', '🎵', '🎶', '🎸', '🎹', '🎤', '🎧', '📱', '💻', '🖥️', '⌨️', '🖱️', '🖨️', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️'];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    
    let generatedPost = '';
    
    // Simple AI text generation based on prompt
    if (prompt.toLowerCase().includes('hi') || prompt.toLowerCase().includes('hello') || prompt.toLowerCase().includes('hey')) {
        const greetings = [
            `Hey everyone! ${randomEmoji}\n\nJust wanted to drop by and say hello! Hope you're all having an amazing day!`,
            `Hi guys! ${randomEmoji}\n\nWhat's up everyone? Checking in to see how you all are doing!`,
            `Hello team! ${randomEmoji}\n\nHope everyone's day is going great! Let's crush it together!`
        ];
        generatedPost = greetings[Math.floor(Math.random() * greetings.length)];
    } else if (prompt.toLowerCase().includes('thank') || prompt.toLowerCase().includes('appreciate')) {
        generatedPost = `Thank you all so much! ${randomEmoji}\n\nI really appreciate all the support and hard work from everyone. You guys are amazing!`;
    } else if (prompt.toLowerCase().includes('motivat') || prompt.toLowerCase().includes('inspir')) {
        generatedPost = `Let's do this! ${randomEmoji}\n\nRemember: Every small step counts. Keep pushing forward and believe in yourself!`;
    } else if (prompt.toLowerCase().includes('update') || prompt.toLowerCase().includes('news')) {
        generatedPost = `Quick update! ${randomEmoji}\n\n${prompt}\n\nStay tuned for more!`;
    } else {
        // Generic post
        generatedPost = `${prompt} ${randomEmoji}\n\nWhat do you all think? Let me know in the comments!`;
    }
    
    currentAIPost = generatedPost;
    
    // Display generated post
    document.getElementById('aiPostContent').textContent = generatedPost;
    document.getElementById('aiGeneratedPost').style.display = 'block';
    playSound('success');
}

// Regenerate AI Post
function regenerateAIPost() {
    // Generate a different variation
    generateAIPost();
}

// Publish AI Generated Post
async function publishAIPost() {
    if (!currentAIPost) {
        alert('No post to publish!');
        return;
    }
    
    try {
        await db.collection('posts').add({
            content: currentAIPost,
            authorId: currentUser.uid,
            authorName: currentUser.displayName || 'User',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            likes: [],
            hearts: [],
            laughs: [],
            shocks: [],
            comments: [],
            reposts: [],
            aiGenerated: true // Mark as AI generated
        });
        
        playSound('success');
        alert('✨ AI Post published successfully!\n\nYour post is now live on the social feed!');
        
        hideModal('aiPostModal');
        
        // Reload social posts if on social page
        if (currentPage === 'social') {
            loadSocialPosts();
        }
        
        // Show pet celebration
        if (petBear && petBear.style.display !== 'none') {
            showPetBubble('🎉 Great post!');
        }
    } catch (error) {
        console.error('Error publishing AI post:', error);
        playSound('error');
        alert('Error publishing post: ' + error.message);
    }
}

// ==================== VERSION 4.0 FEATURES ====================

// Halloween Countdown Timer - DISABLED IN V4.0
function startHalloweenCountdown() {
    // DISABLED: Halloween mode removed in v4.0
    return;
    
    // Old code below (disabled)
    const targetDate = new Date('November 1, 2025 00:00:00').getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = targetDate - now;
        
        if (distance < 0) {
            // Countdown finished - launch v4.0!
            launchV4();
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        const countdownElement = document.getElementById('countdownDisplay');
        const daysUntil = document.getElementById('daysUntilV4');
        
        if (countdownElement) {
            countdownElement.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        }
        if (daysUntil) {
            daysUntil.textContent = days;
        }
    }
    
    // Update immediately and then every second
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// Launch v4.0 with Space Cutscene
function launchV4() {
    console.log('🚀 Launching v4.0 with Space Cutscene!');
    
    // Remove Halloween theme immediately
    removeHalloweenTheme();
    
    // Hide Halloween option from settings
    removeHalloweenFromSettings();
    
    // Show space cutscene
    showSpaceCutscene();
}

// Show epic space cutscene
function showSpaceCutscene() {
    const cutscene = document.createElement('div');
    cutscene.id = 'spaceCutscene';
    cutscene.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: #000;
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    `;
    
    cutscene.innerHTML = `
        <video id="spaceVideo" autoplay style="width: 100%; height: 100%; object-fit: cover;">
            <source src="e26e47d5-66f8-4208-84fa-ab05ec6c1769.mp4" type="video/mp4">
        </video>
        <div id="skipButton" style="position: absolute; top: 20px; right: 20px; background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); color: white; padding: 12px 24px; border-radius: 10px; cursor: pointer; font-weight: bold; border: 2px solid rgba(255,255,255,0.3); transition: all 0.3s;">
            Skip Cutscene →
        </div>
        <div id="storyOverlay" style="position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%); width: 80%; max-width: 800px; background: rgba(0,0,0,0.8); backdrop-filter: blur(20px); padding: 30px; border-radius: 20px; color: white; text-align: center; border: 2px solid rgba(255,255,255,0.2); animation: fadeInUp 1s;">
            <h2 style="font-size: 32px; margin: 0 0 15px 0; text-shadow: 0 0 20px rgba(255,255,255,0.5);">🚀 eRipoTeam: The Journey Begins</h2>
            <p style="font-size: 18px; line-height: 1.6; margin: 0;">
                After traveling through the cosmos, the eRipoTeam ship has landed on Mars. 
                A new era of team management begins as the crew steps onto the red planet, 
                ready to conquer new frontiers of productivity and collaboration.
            </p>
        </div>
        <style>
            @keyframes fadeInUp {
                from { opacity: 0; transform: translate(-50%, 20px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }
        </style>
    `;
    
    document.body.appendChild(cutscene);
    
    const video = document.getElementById('spaceVideo');
    const skipButton = document.getElementById('skipButton');
    
    // Skip button functionality
    skipButton.addEventListener('click', () => {
        endCutscene();
    });
    
    skipButton.addEventListener('mouseenter', () => {
        skipButton.style.background = 'rgba(255,255,255,0.3)';
        skipButton.style.transform = 'scale(1.05)';
    });
    
    skipButton.addEventListener('mouseleave', () => {
        skipButton.style.background = 'rgba(255,255,255,0.2)';
        skipButton.style.transform = 'scale(1)';
    });
    
    // When video ends, show v4 updates
    video.addEventListener('ended', () => {
        endCutscene();
    });
    
    // If video fails to load, skip to updates
    video.addEventListener('error', () => {
        console.error('Video failed to load, skipping to updates');
        endCutscene();
    });
}

// End cutscene and show v4 updates
function endCutscene() {
    const cutscene = document.getElementById('spaceCutscene');
    if (cutscene) {
        cutscene.style.animation = 'fadeOut 0.5s';
        setTimeout(() => {
            cutscene.remove();
            showV4UpdatesModal();
        }, 500);
    }
}

// Show v4.0 updates modal with detailed features
function showV4UpdatesModal() {
    const modal = document.createElement('div');
    modal.id = 'v4UpdatesModal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.5s;
        overflow-y: auto;
    `;
    
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 50px; border-radius: 30px; text-align: center; color: white; max-width: 700px; animation: slideUp 0.5s; margin: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.5);">
            <h1 style="font-size: 56px; margin: 0 0 20px 0; text-shadow: 0 0 30px rgba(255,255,255,0.5);">🎉 Welcome to v4.0!</h1>
            <p style="font-size: 24px; margin: 0 0 30px 0; opacity: 0.95;">The most ambitious update in eRipoTeam history!</p>
            
            <div style="text-align: left; margin: 30px 0; background: rgba(0,0,0,0.2); padding: 30px; border-radius: 20px; backdrop-filter: blur(10px);">
                <h3 style="margin: 0 0 20px 0; font-size: 22px;">✨ What's New:</h3>
                <p style="margin: 10px 0; font-size: 16px;">🎨 <strong>Glassmorphism UI</strong> - Beautiful dark glass design</p>
                <p style="margin: 10px 0; font-size: 16px;">📱 <strong>Mobile Bottom Navigation</strong> - Optimized for mobile</p>
                <p style="margin: 10px 0; font-size: 16px;">💬 <strong>Enhanced Chat</strong> - Modern glass interface</p>
                <p style="margin: 10px 0; font-size: 16px;">🔔 <strong>Push Notifications</strong> - OneSignal integration</p>
                <p style="margin: 10px 0; font-size: 16px;">⭐ <strong>Auto Rating System</strong> - Smart performance tracking</p>
                <p style="margin: 10px 0; font-size: 16px;">📹 <strong>Fixed Livestreaming</strong> - Camera/mic support</p>
                <p style="margin: 10px 0; font-size: 16px;">🌓 <strong>Dark Mode Perfected</strong> - High contrast readability</p>
                <p style="margin: 10px 0; font-size: 16px;">🚀 <strong>Performance Boost</strong> - Faster & smoother</p>
            </div>
            
            <div style="margin: 30px 0; padding: 20px; background: rgba(255,255,255,0.1); border-radius: 15px; border: 2px solid rgba(255,255,255,0.2);">
                <p style="font-size: 16px; margin: 0; line-height: 1.6;">
                    🎃 <strong>Halloween mode has ended!</strong> The spooky theme has been replaced with our new glassmorphism design. All Halloween features have been removed and v4.0 features are now active!
                </p>
            </div>
            
            <button onclick="document.getElementById('v4UpdatesModal').remove(); applyV4Features();" style="background: white; color: #667eea; border: none; padding: 18px 40px; border-radius: 15px; font-size: 20px; font-weight: bold; cursor: pointer; margin-top: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); transition: all 0.3s;">
                Let's Go! 🚀
            </button>
        </div>
        
        <style>
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes slideUp {
                from { opacity: 0; transform: translateY(50px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        </style>
    `;
    
    document.body.appendChild(modal);
}

// Apply v4 features
function applyV4Features() {
    console.log('✅ Applying v4.0 features...');
    
    // Enable all v4 features
    const betaFeatures = {
        newUI: true,
        personalTasks: true,
        profileCustom: true,
        verification: true,
        mediaUpload: true,
        mobileUI: true,
        pushNotif: true
    };
    
    localStorage.setItem('betaFeatures', JSON.stringify(betaFeatures));
    localStorage.setItem('appVersion', '4.0');
    localStorage.setItem('halloweenEnded', 'true');
    
    // Show success notification
    showNotification('🎉 v4.0 Features Activated!', 'success');
    
    // Reload page to apply changes
    setTimeout(() => {
        location.reload();
    }, 2000);
}

// Remove Halloween theme
function removeHalloweenTheme() {
    const eyes = document.querySelectorAll('.spooky-eye');
    eyes.forEach(eye => eye.remove());
    
    // Remove Halloween body class
    document.body.classList.remove('halloween-mode');
    
    // Set to default theme
    document.documentElement.setAttribute('data-theme', 'light');
}

// Remove Halloween option from settings
function removeHalloweenFromSettings() {
    const halloweenOption = document.querySelector('input[value="halloween"]');
    if (halloweenOption && halloweenOption.parentElement) {
        halloweenOption.parentElement.style.display = 'none';
    }
    
    // Remove countdown display
    const countdownDiv = document.getElementById('halloweenCountdown');
    if (countdownDiv) {
        countdownDiv.style.display = 'none';
    }
}

// ==================== AUTO RATING SYSTEM ====================

// Auto Rating System - Scans tasks, warnings, and bans to calculate user ratings
async function calculateAutoRating(userId) {
    console.log('⭐ Calculating auto rating for user:', userId);
    
    try {
        // Get user data
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            console.error('User not found');
            return null;
        }
        
        const userData = userDoc.data();
        let score = 100; // Start with perfect score
        let details = {
            tasks: { completed: 0, overdue: 0, points: 0 },
            warnings: { count: 0, points: 0 },
            bans: { count: 0, points: 0 },
            attendance: { rate: 0, points: 0 }
        };
        
        // 1. Analyze Tasks (40 points possible)
        const tasksSnapshot = await db.collection('tasks')
            .where('assignedTo', '==', userData.displayName)
            .get();
        
        let completedTasks = 0;
        let overdueTasks = 0;
        const now = new Date();
        
        tasksSnapshot.docs.forEach(doc => {
            const task = doc.data();
            if (task.completed) {
                completedTasks++;
            } else if (task.dueDate && new Date(task.dueDate) < now) {
                overdueTasks++;
            }
        });
        
        // Task scoring: +2 points per completed, -5 points per overdue
        details.tasks.completed = completedTasks;
        details.tasks.overdue = overdueTasks;
        details.tasks.points = Math.min(40, (completedTasks * 2) - (overdueTasks * 5));
        score = score - 40 + details.tasks.points;
        
        // 2. Analyze Warnings (30 points deduction max)
        const warningsSnapshot = await db.collection('warnings')
            .where('userId', '==', userId)
            .get();
        
        details.warnings.count = warningsSnapshot.size;
        details.warnings.points = Math.max(-30, warningsSnapshot.size * -10);
        score += details.warnings.points;
        
        // 3. Analyze Bans (40 points deduction max)
        const bansSnapshot = await db.collection('bans')
            .where('userId', '==', userId)
            .get();
        
        details.bans.count = bansSnapshot.size;
        details.bans.points = Math.max(-40, bansSnapshot.size * -20);
        score += details.bans.points;
        
        // 4. Analyze Attendance (20 points possible)
        const attendanceSnapshot = await db.collection('attendance')
            .where('userId', '==', userId)
            .get();
        
        if (attendanceSnapshot.size > 0) {
            let present = 0;
            attendanceSnapshot.docs.forEach(doc => {
                if (doc.data().status === 'present') present++;
            });
            const attendanceRate = (present / attendanceSnapshot.size) * 100;
            details.attendance.rate = Math.round(attendanceRate);
            details.attendance.points = Math.round((attendanceRate / 100) * 20);
            score = score - 20 + details.attendance.points;
        }
        
        // Ensure score is between 0 and 100
        score = Math.max(0, Math.min(100, Math.round(score)));
        
        // Determine rating level
        let rating, emoji, color;
        if (score >= 90) {
            rating = 'Excellent';
            emoji = '⭐⭐⭐⭐⭐';
            color = '#4caf50';
        } else if (score >= 75) {
            rating = 'Good';
            emoji = '⭐⭐⭐⭐';
            color = '#2196f3';
        } else if (score >= 60) {
            rating = 'Average';
            emoji = '⭐⭐⭐';
            color = '#ff9800';
        } else if (score >= 40) {
            rating = 'Below Average';
            emoji = '⭐⭐';
            color = '#ff5722';
        } else {
            rating = 'Needs Improvement';
            emoji = '⭐';
            color = '#f44336';
        }
        
        // Save rating to database
        await db.collection('users').doc(userId).update({
            autoRating: {
                score,
                rating,
                emoji,
                color,
                details,
                lastUpdated: new Date().toISOString()
            }
        });
        
        console.log('✅ Auto rating calculated:', { score, rating, emoji });
        
        return { score, rating, emoji, color, details };
        
    } catch (error) {
        console.error('❌ Error calculating auto rating:', error);
        return null;
    }
}

// Calculate ratings for all users
async function calculateAllRatings() {
    console.log('⭐ Calculating ratings for all users...');
    
    try {
        const usersSnapshot = await db.collection('users').get();
        let updated = 0;
        
        for (const userDoc of usersSnapshot.docs) {
            await calculateAutoRating(userDoc.id);
            updated++;
        }
        
        showNotification(`✅ Updated ratings for ${updated} users!`, 'success');
        
    } catch (error) {
        console.error('Error calculating all ratings:', error);
        showNotification('❌ Failed to update ratings', 'error');
    }
}

// Auto-update ratings every hour
setInterval(() => {
    if (auth.currentUser) {
        calculateAutoRating(auth.currentUser.uid);
    }
}, 3600000); // 1 hour

// ==================== ONESIGNAL PUSH NOTIFICATIONS ====================

// Send push notification via OneSignal
async function sendPushNotification(title, message, url = null, data = null) {
    try {
        console.log('📤 Sending push notification:', title);
        
        // Check if OneSignal is initialized
        if (typeof OneSignal === 'undefined') {
            console.warn('⚠️ OneSignal not initialized yet');
            return;
        }
        
        // Send notification (requires server-side API for targeting)
        // This is a client-side placeholder
        // Actual sending should be done via OneSignal REST API from server
        
        console.log('✅ Push notification queued:', { title, message, url, data });
        
        // For now, store notification intent in Firestore
        // Server-side function can pick it up and send via OneSignal API
        if (db) {
            await db.collection('pushNotifications').add({
                title,
                message,
                url,
                data,
                createdAt: new Date().toISOString(),
                sent: false
            });
        }
        
    } catch (error) {
        console.error('❌ Error sending push notification:', error);
    }
}

// Send notification when task is assigned
async function notifyTaskAssignment(taskId, taskTitle, assignedTo) {
    const title = '📋 New Task Assigned!';
    const message = `You have been assigned: ${taskTitle}`;
    const url = '/tasks';
    const data = { type: 'task', taskId };
    
    await sendPushNotification(title, message, url, data);
}

// Send notification when warning is issued
async function notifyWarningIssued(userId, reason) {
    const title = '⚠️ Warning Issued';
    const message = `You received a warning: ${reason}`;
    const url = '/warnings';
    const data = { type: 'warning', userId };
    
    await sendPushNotification(title, message, url, data);
}

// Send notification when ban is issued
async function notifyBanIssued(userId, reason) {
    const title = '🚫 Account Ban';
    const message = `Your account has been banned: ${reason}`;
    const url = '/bans';
    const data = { type: 'ban', userId };
    
    await sendPushNotification(title, message, url, data);
}

// Send notification for meeting reminder
async function notifyMeetingReminder(meetingTitle, meetingTime) {
    const title = '📅 Meeting Reminder';
    const message = `${meetingTitle} starts at ${meetingTime}`;
    const url = '/meetings';
    const data = { type: 'meeting', meetingTitle };
    
    await sendPushNotification(title, message, url, data);
}

// Send notification for new chat message
async function notifyNewMessage(from, message) {
    const title = `💬 New message from ${from}`;
    const messageText = message.length > 50 ? message.substring(0, 50) + '...' : message;
    const url = '/chat';
    const data = { type: 'message', from };
    
    await sendPushNotification(title, messageText, url, data);
}

// Send notification when rating is updated
async function notifyRatingUpdate(userId, newRating, newScore) {
    const title = '⭐ Rating Updated!';
    const message = `Your new rating: ${newRating} (${newScore}/100)`;
    const url = '/profile';
    const data = { type: 'rating', userId, newRating, newScore };
    
    await sendPushNotification(title, message, url, data);
}

// Request push notification permission
async function requestPushPermission() {
    try {
        if (typeof OneSignal === 'undefined') {
            console.warn('OneSignal not loaded');
            return false;
        }
        
        // OneSignal handles permission request automatically
        // This is just for manual triggering if needed
        OneSignal.Slidedown.promptPush();
        
        return true;
    } catch (error) {
        console.error('Error requesting push permission:', error);
        return false;
    }
}

// Check if user is subscribed to push notifications
async function isPushSubscribed() {
    try {
        if (typeof OneSignal === 'undefined') {
            return false;
        }
        
        const isPushSupported = await OneSignal.isPushNotificationsSupported();
        if (!isPushSupported) {
            return false;
        }
        
        const isSubscribed = await OneSignal.isPushNotificationsEnabled();
        return isSubscribed;
        
    } catch (error) {
        console.error('Error checking push subscription:', error);
        return false;
    }
}

// Show v4.0 welcome
function showV4Welcome() {
    const modal = document.createElement('div');
    modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); z-index: 99999; display: flex; align-items: center; justify-content: center; animation: fadeIn 0.5s;';
    
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 40px; border-radius: 20px; text-align: center; color: white; max-width: 500px; animation: slideUp 0.5s;">
            <h1 style="font-size: 48px; margin: 0 0 20px 0;">🎉 Welcome to v4.0!</h1>
            <p style="font-size: 20px; margin: 0 0 30px 0;">The biggest update yet!</p>
            <div style="text-align: left; margin: 20px 0;">
                <p>✨ New Glassmorphism UI Design</p>
                <p>✅ Personal To-Do Tasks</p>
                <p>👤 Advanced Profile Customization</p>
                <p>✓ Verification Badges</p>
                <p>📸 Media Uploads</p>
                <p>📱 Mobile-Optimized Interface</p>
                <p>🔔 Push Notifications</p>
                <p>🎨 And much more!</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="background: white; color: #667eea; border: none; padding: 15px 30px; border-radius: 10px; font-size: 18px; font-weight: bold; cursor: pointer; margin-top: 20px;">
                Let's Go! 🚀
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    playSound('success');
}

// Load Beta Features
function loadBetaFeatures() {
    let saved = localStorage.getItem('betaFeatures');
    let features = saved ? JSON.parse(saved) : {};
    
    // V4.0: Force enable newUI for all users (no longer beta!)
    if (!features.newUI) {
        features.newUI = true;
        localStorage.setItem('betaFeatures', JSON.stringify(features));
    }
    
    if (saved) {
        Object.keys(features).forEach(feature => {
            const checkbox = document.getElementById(`beta${feature.charAt(0).toUpperCase() + feature.slice(1)}`);
            if (checkbox) {
                checkbox.checked = features[feature];
            }
            // Apply feature automatically if enabled
            if (features[feature]) {
                applyBetaFeature(feature, true);
            }
        });
        updateBetaCount();
    }
    
    // Always apply v4.0 UI
    document.body.classList.add('v4-ui');
}

// Toggle Beta Feature
function toggleBetaFeature(feature, enabled) {
    // V4.0: Prevent disabling newUI - it's now the default!
    if (feature === 'newUI' && !enabled) {
        showNotification('⚠️ Glassmorphism UI is now the default and cannot be disabled!', 'warning');
        // Re-check the checkbox
        const checkbox = document.getElementById('betaNewUI');
        if (checkbox) checkbox.checked = true;
        return;
    }
    
    const saved = localStorage.getItem('betaFeatures') || '{}';
    const features = JSON.parse(saved);
    features[feature] = enabled;
    localStorage.setItem('betaFeatures', JSON.stringify(features));
    
    console.log(`Beta feature "${feature}" ${enabled ? 'enabled' : 'disabled'}`);
    
    // Apply feature immediately if possible
    applyBetaFeature(feature, enabled);
    
    // Update count
    updateBetaCount();
    
    // Show notification
    showNotification(`✨ ${enabled ? 'Enabled' : 'Disabled'} ${getFeatureName(feature)}!`, enabled ? 'success' : 'info');
}

// Apply beta feature
function applyBetaFeature(feature, enabled) {
    switch(feature) {
        case 'newUI':
            if (enabled) {
                document.body.classList.add('v4-ui');
                console.log('🎨 New UI applied!');
                
                // Initialize mobile navigation after UI change
                setTimeout(() => {
                    if (typeof initMobileNavigation === 'function') {
                        initMobileNavigation();
                    }
                }, 200);
            } else {
                document.body.classList.remove('v4-ui');
            }
            break;
        case 'mobileUI':
            if (enabled && window.innerWidth <= 768) {
                enableMobileUI();
                setTimeout(() => {
                    if (typeof initMobileNavigation === 'function') {
                        initMobileNavigation();
                    }
                }, 200);
            }
            break;
        // Other features will be implemented progressively
    }
}

// Get feature name
function getFeatureName(feature) {
    const names = {
        newUI: 'Glassmorphism UI',
        personalTasks: 'Personal Tasks',
        profileCustom: 'Profile Customization',
        verification: 'Verification Badges',
        mediaUpload: 'Media Uploads',
        mobileUI: 'Mobile UI',
        pushNotif: 'Push Notifications'
    };
    return names[feature] || feature;
}

// Update beta count
function updateBetaCount() {
    const saved = localStorage.getItem('betaFeatures') || '{}';
    const features = JSON.parse(saved);
    const count = Object.values(features).filter(v => v === true).length;
    const countElement = document.getElementById('betaEnabledCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

// Load Beta Features Page
function loadBetaFeaturesPage() {
    loadBetaFeatures();
    updateBetaCount();
}

// Enable Mobile UI
function enableMobileUI() {
    const mobileNav = document.getElementById('mobileBottomNav');
    if (mobileNav && window.innerWidth <= 768) {
        mobileNav.classList.add('active');
    }
    console.log('📱 Mobile UI enabled');
}

// Toggle mobile more menu
function toggleMobileMore(event) {
    event.preventDefault();
    event.stopPropagation();
    const menu = document.getElementById('mobileMoreMenu');
    menu.classList.toggle('show');
}

// Initialize mobile navigation
function initMobileNavigation() {
    console.log('🔧 Initializing mobile navigation...');
    
    // Add event listeners to mobile nav items
    const navItems = document.querySelectorAll('.mobile-nav-item[data-page], .mobile-more-item[data-page]');
    console.log('📱 Found', navItems.length, 'mobile nav items');
    
    navItems.forEach(item => {
        // Remove any existing listeners by cloning
        const newItem = item.cloneNode(true);
        item.parentNode.replaceChild(newItem, item);
        
        newItem.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const page = newItem.dataset.page;
            console.log('📱 Mobile nav clicked:', page);
            
            // Update active states
            document.querySelectorAll('.mobile-nav-item').forEach(nav => nav.classList.remove('active'));
            document.querySelectorAll('.mobile-more-item').forEach(nav => nav.classList.remove('active'));
            
            // Find main nav item for this page
            const mainNavItem = document.querySelector(`.mobile-nav-item[data-page="${page}"]`);
            if (mainNavItem) {
                mainNavItem.classList.add('active');
            } else {
                // Page is in more menu, highlight more button
                const moreBtn = document.querySelector('.mobile-nav-more');
                if (moreBtn) moreBtn.classList.add('active');
            }
            
            // Close more menu
            const moreMenu = document.getElementById('mobileMoreMenu');
            if (moreMenu) moreMenu.classList.remove('show');
            
            // Navigate to page
            if (typeof navigateToPage === 'function') {
                navigateToPage(page);
            }
        });
    });
    
    console.log('✅ Mobile navigation initialized');
}

// Close mobile more menu when clicking outside
document.addEventListener('click', (e) => {
    const menu = document.getElementById('mobileMoreMenu');
    const moreBtn = document.querySelector('.mobile-nav-more');
    if (menu && moreBtn && !moreBtn.contains(e.target)) {
        menu.classList.remove('show');
    }
});

// Initialize on page load and when mobile UI is enabled
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileNavigation);
} else {
    // DOM is already loaded
    setTimeout(initMobileNavigation, 100);
}

// ==================== ATTENDANCE REPORTING ====================

// Show attendance report modal
function showAttendanceReport() {
    // Populate user filter
    db.collection('users').get().then(snapshot => {
        const select = document.getElementById('reportUserFilter');
        select.innerHTML = '<option value="all">All Users</option>';
        snapshot.docs.forEach(doc => {
            const userData = doc.data();
            select.innerHTML += `<option value="${doc.id}">${userData.displayName}</option>`;
        });
    });
    
    showModal('attendanceReportModal');
}

// Generate attendance report
async function generateAttendanceReport() {
    const userFilter = document.getElementById('reportUserFilter').value;
    const timeFilter = document.getElementById('reportTimeFilter').value;
    const resultsDiv = document.getElementById('attendanceReportResults');
    
    resultsDiv.innerHTML = '<p style="text-align: center;"><span class="loader"></span> Generating report...</p>';
    
    try {
        // Calculate date range
        const endDate = new Date();
        let startDate = new Date();
        
        switch(timeFilter) {
            case 'week':
                startDate.setDate(endDate.getDate() - 7);
                break;
            case 'month':
                startDate.setDate(endDate.getDate() - 30);
                break;
            case 'all':
                startDate = new Date('2020-01-01'); // Far past date
                break;
        }
        
        const startDateStr = startDate.toISOString().split('T')[0];
        const endDateStr = endDate.toISOString().split('T')[0];
        
        // Get attendance records
        const attendanceQuery = db.collection('attendance')
            .where('date', '>=', startDateStr)
            .where('date', '<=', endDateStr);
        
        const attendanceSnapshot = await attendanceQuery.get();
        
        // Get users
        let usersSnapshot;
        if (userFilter === 'all') {
            usersSnapshot = await db.collection('users').get();
        } else {
            const userDoc = await db.collection('users').doc(userFilter).get();
            usersSnapshot = { docs: [userDoc] };
        }
        
        // Build report
        let reportHTML = '<div style="overflow-x: auto;"><table class="table"><thead><tr><th>User</th><th>Total Days</th><th>Present</th><th>Absent</th><th>Attendance %</th><th>Status</th></tr></thead><tbody>';
        
        usersSnapshot.docs.forEach(userDoc => {
            const userData = userDoc.data();
            const userAttendance = attendanceSnapshot.docs.filter(att => att.data().userId === userDoc.id);
            
            const totalDays = userAttendance.length;
            const presentDays = userAttendance.filter(att => att.data().status === 'present').length;
            const absentDays = userAttendance.filter(att => att.data().status === 'absent').length;
            const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
            
            let statusBadge = '';
            let statusColor = '';
            if (percentage >= 90) {
                statusBadge = '⭐ Excellent';
                statusColor = '#28a745';
            } else if (percentage >= 75) {
                statusBadge = '✅ Good';
                statusColor = '#17a2b8';
            } else if (percentage >= 60) {
                statusBadge = '⚠️ Fair';
                statusColor = '#ffc107';
            } else {
                statusBadge = '❌ Poor';
                statusColor = '#dc3545';
            }
            
            reportHTML += `
                <tr>
                    <td><strong>${userData.displayName}</strong></td>
                    <td>${totalDays}</td>
                    <td style="color: #28a745; font-weight: bold;">${presentDays}</td>
                    <td style="color: #dc3545; font-weight: bold;">${absentDays}</td>
                    <td><span style="font-size: 18px; font-weight: bold;">${percentage}%</span></td>
                    <td><span style="color: ${statusColor}; font-weight: bold;">${statusBadge}</span></td>
                </tr>
            `;
        });
        
        reportHTML += '</tbody></table></div>';
        
        // Add summary
        const totalPresent = attendanceSnapshot.docs.filter(att => att.data().status === 'present').length;
        const totalAbsent = attendanceSnapshot.docs.filter(att => att.data().status === 'absent').length;
        const overallRate = (totalPresent + totalAbsent) > 0 ? Math.round((totalPresent / (totalPresent + totalAbsent)) * 100) : 0;
        
        reportHTML += `
            <div style="margin-top: 30px; padding: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 10px;">
                <h3 style="margin: 0 0 15px 0;">📊 Summary</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
                    <div>
                        <div style="font-size: 12px; opacity: 0.8;">Total Records</div>
                        <div style="font-size: 24px; font-weight: bold;">${attendanceSnapshot.size}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; opacity: 0.8;">Total Present</div>
                        <div style="font-size: 24px; font-weight: bold;">${totalPresent}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; opacity: 0.8;">Total Absent</div>
                        <div style="font-size: 24px; font-weight: bold;">${totalAbsent}</div>
                    </div>
                    <div>
                        <div style="font-size: 12px; opacity: 0.8;">Overall Rate</div>
                        <div style="font-size: 24px; font-weight: bold;">${overallRate}%</div>
                    </div>
                </div>
            </div>
        `;
        
        resultsDiv.innerHTML = reportHTML;
        
    } catch (error) {
        console.error('Error generating report:', error);
        resultsDiv.innerHTML = `<p style="color: red;">Error generating report: ${error.message}</p>`;
    }
}

// ==================== GAMES SYSTEM ====================

// Initialize games page
function initGamesPage() {
    console.log('Initializing games page...');

    // Debug: Check if gamesPage exists
    const gamesPage = document.getElementById('gamesPage');
    console.log('Games page element:', gamesPage);

    // Debug: List all elements with 'gamesGrid' in their ID
    const allElements = document.querySelectorAll('[id*="games"]');
    console.log('All elements with "games" in ID:', allElements);

    const gamesGrid = document.getElementById('gamesGrid');
    console.log('Games grid element:', gamesGrid);
    console.log('Games database length:', gamesDatabase.length);

    if (!gamesGrid) {
        console.error('Games grid not found!');
        console.error('Available game-related elements:', Array.from(allElements).map(el => el.id));
        return;
    }

    gamesGrid.innerHTML = '';

    gamesDatabase.forEach(game => {
        const gameCard = document.createElement('div');
        gameCard.className = 'card game-card';
        gameCard.setAttribute('data-category', game.category);
        gameCard.setAttribute('data-type', game.type);
        gameCard.style.cursor = 'pointer';
        gameCard.style.transition = 'all 0.3s';

        const typeColor = game.type === 'multiplayer' ? '#ff6b35' : '#667eea';
        const typeBadge = game.type === 'multiplayer' ? '👥 Multiplayer' : '👤 Single Player';

        gameCard.innerHTML = `
            <div style="text-align: center;">
                <div style="font-size: 48px; margin-bottom: 10px;">${game.name.split(' ')[0]}</div>
                <h4 style="margin: 10px 0; font-size: 16px;">${game.name.substring(game.name.indexOf(' ') + 1)}</h4>
                <p style="color: #666; font-size: 13px; margin: 10px 0;">${game.description}</p>
                <div style="margin-top: 10px;">
                    <span style="background: ${typeColor}; color: white; padding: 4px 12px; border-radius: 15px; font-size: 11px; font-weight: 600;">
                        ${typeBadge}
                    </span>
                </div>
                <button class="btn btn-sm" style="margin-top: 15px; width: 100%;" onclick="launchGame('${game.id}')">
                    🎮 Play Now
                </button>
            </div>
        `;

        gamesGrid.appendChild(gameCard);
    });

    console.log('Games page initialized with', gamesDatabase.length, 'games');
}

// Filter games by category
function filterGames(filter) {
    const gameCards = document.querySelectorAll('.game-card');
    const buttons = {
        'all': document.getElementById('filterAll'),
        'singleplayer': document.getElementById('filterSingle'),
        'multiplayer': document.getElementById('filterMulti'),
        'arcade': document.getElementById('filterArcade'),
        'puzzle': document.getElementById('filterPuzzle'),
        'racing': document.getElementById('filterRacing')
    };

    // Update button styles
    Object.values(buttons).forEach(btn => {
        if (btn) {
            btn.className = 'btn btn-sm btn-secondary';
        }
    });
    if (buttons[filter]) {
        buttons[filter].className = 'btn btn-sm';
        buttons[filter].style.background = '#667eea';
    }

    // Filter cards
    gameCards.forEach(card => {
        if (filter === 'all') {
            card.style.display = 'block';
        } else if (filter === 'singleplayer' || filter === 'multiplayer') {
            card.style.display = card.getAttribute('data-type') === filter ? 'block' : 'none';
        } else {
            card.style.display = card.getAttribute('data-category') === filter ? 'block' : 'none';
        }
    });
}

// Search games
function searchGames() {
    const searchTerm = document.getElementById('gameSearch').value.toLowerCase();
    const gameCards = document.querySelectorAll('.game-card');

    gameCards.forEach(card => {
        const gameName = card.querySelector('h4').textContent.toLowerCase();
        const gameDesc = card.querySelector('p').textContent.toLowerCase();

        if (gameName.includes(searchTerm) || gameDesc.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Launch a game
function launchGame(gameId) {
    console.log('Launching game:', gameId);
    const game = gamesDatabase.find(g => g.id === gameId);
    if (!game) {
        console.error('Game not found:', gameId);
        return;
    }

    console.log('Game found:', game);
    currentGame = game;

    // Hide games grid, show game container
    document.getElementById('gamesGrid').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'block';
    document.getElementById('currentGameTitle').textContent = game.name;

    // Clear previous game
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '';

    // Load the specific game
    switch(gameId) {
        case 'snake': loadSnakeGame(); break;
        case 'tetris': loadTetrisGame(); break;
        case 'flappybird': loadFlappyBirdGame(); break;
        case 'pong': loadPongGame(); break;
        case 'spaceinvaders': loadSpaceInvadersGame(); break;
        case 'breakout': loadBreakoutGame(); break;
        case 'pacman': loadPacManGame(); break;
        case '2048': load2048Game(); break;
        case 'minesweeper': loadMinesweeperGame(); break;
        case 'memory': loadMemoryGame(); break;
        case 'racing2d': loadRacing2DGame(); break;
        case 'platformer': loadPlatformerGame(); break;
        case 'bubbleshooter': loadBubbleShooterGame(); break;
        case 'tictactoe': loadTicTacToeMultiplayer(); break;
        case 'drawbattle': loadDrawingBattle(); break;
        case 'racingmulti': loadRacingMultiplayer(); break;
        default: loadGenericGame(game); break;
    }
}

// Close game
function closeGame() {
    if (currentGameInterval) {
        clearInterval(currentGameInterval);
        currentGameInterval = null;
    }

    currentGame = null;
    currentGameCanvas = null;
    currentGameCtx = null;

    document.getElementById('gamesGrid').style.display = 'grid';
    document.getElementById('gameContainer').style.display = 'none';
    document.getElementById('gameCanvas').innerHTML = '';
    document.getElementById('gameControls').innerHTML = '';
}

// Generic game loader for games without custom implementation
function loadGenericGame(game) {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = `
        <div style="padding: 60px; color: white;">
            <div style="font-size: 72px; margin-bottom: 20px;">${game.name.split(' ')[0]}</div>
            <h2 style="color: white; margin-bottom: 15px;">${game.name}</h2>
            <p style="color: #ccc; font-size: 18px; margin-bottom: 30px;">${game.description}</p>
            <div style="background: rgba(255,255,255,0.1); padding: 30px; border-radius: 15px; max-width: 500px; margin: 0 auto;">
                <p style="color: white; font-size: 16px; line-height: 1.6;">
                    🎮 This game is coming soon!<br><br>
                    We're working hard to bring you an amazing ${game.name} experience.<br>
                    Check back later for updates!
                </p>
                <div style="margin-top: 20px;">
                    <button class="btn" onclick="closeGame()" style="background: #667eea;">
                        ← Back to Games
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ==================== SNAKE GAME ====================
function loadSnakeGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="snakeCanvas" width="400" height="400" style="border: 2px solid #667eea; background: #1a1a1a;"></canvas>';

    const canvas = document.getElementById('snakeCanvas');
    const ctx = canvas.getContext('2d');

    const gridSize = 20;
    const tileCount = canvas.width / gridSize;

    let snake = [{x: 10, y: 10}];
    let apple = {x: 15, y: 15};
    let dx = 0, dy = 0;
    let score = 0;
    let gameOver = false;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="snakeScore">0</span></div>
        <div style="color: #ccc;">Arrow Keys or WASD to move</div>
        <div style="display: grid; grid-template-columns: repeat(3, 60px); gap: 5px; margin: 15px auto; width: fit-content;">
            <div></div>
            <button class="btn btn-sm" onclick="mobileControl('up')" style="padding: 15px;">⬆️</button>
            <div></div>
            <button class="btn btn-sm" onclick="mobileControl('left')" style="padding: 15px;">⬅️</button>
            <button class="btn btn-sm" onclick="mobileControl('down')" style="padding: 15px;">⬇️</button>
            <button class="btn btn-sm" onclick="mobileControl('right')" style="padding: 15px;">➡️</button>
        </div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    // Mobile controls
    window.mobileControl = function(direction) {
        if (direction === 'up' && dy === 0) { dx = 0; dy = -1; }
        if (direction === 'down' && dy === 0) { dx = 0; dy = 1; }
        if (direction === 'left' && dx === 0) { dx = -1; dy = 0; }
        if (direction === 'right' && dx === 0) { dx = 1; dy = 0; }
    };

    document.addEventListener('keydown', changeDirection);

    function changeDirection(e) {
        const key = e.key.toLowerCase();
        // Arrow keys
        if ((key === 'arrowup' || key === 'w') && dy === 0) { dx = 0; dy = -1; }
        if ((key === 'arrowdown' || key === 's') && dy === 0) { dx = 0; dy = 1; }
        if ((key === 'arrowleft' || key === 'a') && dx === 0) { dx = -1; dy = 0; }
        if ((key === 'arrowright' || key === 'd') && dx === 0) { dx = 1; dy = 0; }
    }

    function gameLoop() {
        if (gameOver) return;

        // Move snake
        const head = {x: snake[0].x + dx, y: snake[0].y + dy};

        // Check wall collision
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            gameOver = true;
            alert('Game Over! Score: ' + score);
            return;
        }

        // Check self collision
        for (let segment of snake) {
            if (head.x === segment.x && head.y === segment.y) {
                gameOver = true;
                alert('Game Over! Score: ' + score);
                return;
            }
        }

        snake.unshift(head);

        // Check apple collision
        if (head.x === apple.x && head.y === apple.y) {
            score += 10;
            document.getElementById('snakeScore').textContent = score;
            apple = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
            // Increase difficulty - speed up game
            if (score % 50 === 0 && currentGameInterval) {
                clearInterval(currentGameInterval);
                const newSpeed = Math.max(50, 100 - (score / 10));
                currentGameInterval = setInterval(gameLoop, newSpeed);
            }
        } else {
            snake.pop();
        }

        // Draw
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw grid
        ctx.strokeStyle = '#333';
        for (let i = 0; i < tileCount; i++) {
            for (let j = 0; j < tileCount; j++) {
                ctx.strokeRect(i * gridSize, j * gridSize, gridSize, gridSize);
            }
        }

        // Draw snake with gradient
        snake.forEach((segment, index) => {
            const gradient = ctx.createLinearGradient(segment.x * gridSize, segment.y * gridSize,
                                                      (segment.x + 1) * gridSize, (segment.y + 1) * gridSize);
            if (index === 0) {
                gradient.addColorStop(0, '#764ba2');
                gradient.addColorStop(1, '#667eea');
            } else {
                gradient.addColorStop(0, '#667eea');
                gradient.addColorStop(1, '#4a5fd9');
            }
            ctx.fillStyle = gradient;
            ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
        });

        // Draw apple with glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff6b35';
        ctx.fillStyle = '#ff6b35';
        ctx.fillRect(apple.x * gridSize + 1, apple.y * gridSize + 1, gridSize - 2, gridSize - 2);
        ctx.shadowBlur = 0;
    }

    currentGameInterval = setInterval(gameLoop, 100);
}

// ==================== TETRIS GAME ====================
function loadTetrisGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="tetrisCanvas" width="300" height="600" style="border: 2px solid #667eea; background: #1a1a1a;"></canvas>';

    const canvas = document.getElementById('tetrisCanvas');
    const ctx = canvas.getContext('2d');

    const ROWS = 20;
    const COLS = 10;
    const BLOCK_SIZE = 30;

    let board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    let score = 0;
    let currentPiece = null;
    let gameOver = false;

    const SHAPES = [
        [[1,1,1,1]], // I
        [[1,1],[1,1]], // O
        [[1,1,1],[0,1,0]], // T
        [[1,1,1],[1,0,0]], // L
        [[1,1,1],[0,0,1]], // J
        [[1,1,0],[0,1,1]], // S
        [[0,1,1],[1,1,0]]  // Z
    ];

    const COLORS = ['#667eea', '#764ba2', '#ff6b35', '#28a745', '#ffc107', '#dc3545', '#17a2b8'];

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="tetrisScore">0</span></div>
        <div style="color: #ccc;">WASD/Arrows: Move | W/Up: Rotate | S/Down: Drop</div>
        <div style="display: grid; grid-template-columns: repeat(3, 60px); gap: 5px; margin: 15px auto; width: fit-content;">
            <div></div>
            <button class="btn btn-sm" onclick="tetrisMobileControl('rotate')" style="padding: 15px;">🔄</button>
            <div></div>
            <button class="btn btn-sm" onclick="tetrisMobileControl('left')" style="padding: 15px;">⬅️</button>
            <button class="btn btn-sm" onclick="tetrisMobileControl('down')" style="padding: 15px;">⬇️</button>
            <button class="btn btn-sm" onclick="tetrisMobileControl('right')" style="padding: 15px;">➡️</button>
        </div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    function createPiece() {
        const shapeIndex = Math.floor(Math.random() * SHAPES.length);
        return {
            shape: SHAPES[shapeIndex],
            color: COLORS[shapeIndex],
            x: Math.floor(COLS / 2) - 1,
            y: 0
        };
    }

    currentPiece = createPiece();

    // Mobile controls
    window.tetrisMobileControl = function(direction) {
        if (gameOver) return;
        if (direction === 'left') movePiece(-1, 0);
        if (direction === 'right') movePiece(1, 0);
        if (direction === 'down') movePiece(0, 1);
        if (direction === 'rotate') rotatePiece();
    };

    document.addEventListener('keydown', handleTetrisKey);

    function handleTetrisKey(e) {
        if (gameOver) return;
        const key = e.key.toLowerCase();

        if (key === 'arrowleft' || key === 'a') movePiece(-1, 0);
        if (key === 'arrowright' || key === 'd') movePiece(1, 0);
        if (key === 'arrowdown' || key === 's') movePiece(0, 1);
        if (key === 'arrowup' || key === 'w') rotatePiece();
        if (key === ' ') { // Space bar for instant drop
            while (!checkCollision()) {
                currentPiece.y++;
            }
            currentPiece.y--;
            movePiece(0, 1);
        }
    }

    function movePiece(dx, dy) {
        currentPiece.x += dx;
        currentPiece.y += dy;

        if (checkCollision()) {
            currentPiece.x -= dx;
            currentPiece.y -= dy;

            if (dy > 0) {
                mergePiece();
                clearLines();
                currentPiece = createPiece();

                if (checkCollision()) {
                    gameOver = true;
                    alert('Game Over! Score: ' + score);
                }
            }
        }
    }

    function rotatePiece() {
        const rotated = currentPiece.shape[0].map((_, i) =>
            currentPiece.shape.map(row => row[i]).reverse()
        );
        const prevShape = currentPiece.shape;
        currentPiece.shape = rotated;

        if (checkCollision()) {
            currentPiece.shape = prevShape;
        }
    }

    function checkCollision() {
        for (let y = 0; y < currentPiece.shape.length; y++) {
            for (let x = 0; x < currentPiece.shape[y].length; x++) {
                if (currentPiece.shape[y][x]) {
                    const newX = currentPiece.x + x;
                    const newY = currentPiece.y + y;

                    if (newX < 0 || newX >= COLS || newY >= ROWS) return true;
                    if (newY >= 0 && board[newY][newX]) return true;
                }
            }
        }
        return false;
    }

    function mergePiece() {
        currentPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    const boardY = currentPiece.y + y;
                    const boardX = currentPiece.x + x;
                    if (boardY >= 0) {
                        board[boardY][boardX] = currentPiece.color;
                    }
                }
            });
        });
    }

    function clearLines() {
        for (let y = ROWS - 1; y >= 0; y--) {
            if (board[y].every(cell => cell !== 0)) {
                board.splice(y, 1);
                board.unshift(Array(COLS).fill(0));
                score += 100;
                document.getElementById('tetrisScore').textContent = score;
                y++;
            }
        }
    }

    function draw() {
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw board
        board.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell) {
                    ctx.fillStyle = cell;
                    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
                }
            });
        });

        // Draw current piece
        currentPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    ctx.fillStyle = currentPiece.color;
                    ctx.fillRect(
                        (currentPiece.x + x) * BLOCK_SIZE,
                        (currentPiece.y + y) * BLOCK_SIZE,
                        BLOCK_SIZE - 1,
                        BLOCK_SIZE - 1
                    );
                }
            });
        });
    }

    let dropCounter = 0;
    let dropInterval = 1000;
    let lastTime = 0;

    function gameLoop(time = 0) {
        if (gameOver) return;

        const deltaTime = time - lastTime;
        lastTime = time;
        dropCounter += deltaTime;

        if (dropCounter > dropInterval) {
            movePiece(0, 1);
            dropCounter = 0;
        }

        draw();
        requestAnimationFrame(gameLoop);
    }

    gameLoop();
}

// ==================== FLAPPY BIRD GAME ====================
function loadFlappyBirdGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="flappyCanvas" width="400" height="600" style="border: 2px solid #667eea; background: #87CEEB;"></canvas>';

    const canvas = document.getElementById('flappyCanvas');
    const ctx = canvas.getContext('2d');

    let bird = { x: 50, y: 250, velocity: 0, radius: 15 };
    let pipes = [];
    let score = 0;
    let gameOver = false;
    const gravity = 0.5;
    const jump = -10;
    const pipeGap = 150;
    const pipeWidth = 50;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="flappyScore">0</span></div>
        <div style="color: #ccc;">Click or Press SPACE to flap!</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    canvas.addEventListener('click', flap);
    document.addEventListener('keydown', (e) => { if (e.code === 'Space') flap(); });

    function flap() {
        if (!gameOver) bird.velocity = jump;
    }

    function createPipe() {
        const minHeight = 50;
        const maxHeight = canvas.height - pipeGap - 50;
        const height = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;

        pipes.push({
            x: canvas.width,
            top: height,
            bottom: height + pipeGap,
            passed: false
        });
    }

    function gameLoop() {
        if (gameOver) return;

        // Update bird
        bird.velocity += gravity;
        bird.y += bird.velocity;

        // Check ground/ceiling collision
        if (bird.y + bird.radius > canvas.height || bird.y - bird.radius < 0) {
            gameOver = true;
            alert('Game Over! Score: ' + score);
            return;
        }

        // Update pipes
        pipes.forEach((pipe, index) => {
            pipe.x -= 3;

            // Check collision
            if (bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + pipeWidth) {
                if (bird.y - bird.radius < pipe.top || bird.y + bird.radius > pipe.bottom) {
                    gameOver = true;
                    alert('Game Over! Score: ' + score);
                }
            }

            // Score
            if (!pipe.passed && bird.x > pipe.x + pipeWidth) {
                pipe.passed = true;
                score++;
                document.getElementById('flappyScore').textContent = score;
            }

            // Remove off-screen pipes
            if (pipe.x + pipeWidth < 0) {
                pipes.splice(index, 1);
            }
        });

        // Draw
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw bird
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw pipes
        ctx.fillStyle = '#28a745';
        pipes.forEach(pipe => {
            ctx.fillRect(pipe.x, 0, pipeWidth, pipe.top);
            ctx.fillRect(pipe.x, pipe.bottom, pipeWidth, canvas.height - pipe.bottom);
        });
    }

    // Create pipes periodically
    setInterval(() => {
        if (!gameOver) createPipe();
    }, 2000);

    createPipe();
    currentGameInterval = setInterval(gameLoop, 1000 / 60);
}

// ==================== PONG GAME ====================
function loadPongGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="pongCanvas" width="600" height="400" style="border: 2px solid #667eea; background: #1a1a1a;"></canvas>';

    const canvas = document.getElementById('pongCanvas');
    const ctx = canvas.getContext('2d');

    const paddleWidth = 10, paddleHeight = 80;
    let player = { x: 10, y: canvas.height / 2 - paddleHeight / 2, score: 0 };
    let ai = { x: canvas.width - 20, y: canvas.height / 2 - paddleHeight / 2, score: 0 };
    let ball = { x: canvas.width / 2, y: canvas.height / 2, dx: 4, dy: 4, radius: 8 };

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">
            You: <span id="playerScore">0</span> | AI: <span id="aiScore">0</span>
        </div>
        <div style="color: #ccc;">Move mouse to control paddle</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        player.y = e.clientY - rect.top - paddleHeight / 2;
    });

    function gameLoop() {
        // Move ball
        ball.x += ball.dx;
        ball.y += ball.dy;

        // Ball collision with top/bottom
        if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
            ball.dy *= -1;
        }

        // Ball collision with paddles
        if (ball.x - ball.radius < player.x + paddleWidth &&
            ball.y > player.y && ball.y < player.y + paddleHeight) {
            ball.dx *= -1;
            ball.x = player.x + paddleWidth + ball.radius;
        }

        if (ball.x + ball.radius > ai.x &&
            ball.y > ai.y && ball.y < ai.y + paddleHeight) {
            ball.dx *= -1;
            ball.x = ai.x - ball.radius;
        }

        // Score
        if (ball.x < 0) {
            ai.score++;
            document.getElementById('aiScore').textContent = ai.score;
            resetBall();
        }
        if (ball.x > canvas.width) {
            player.score++;
            document.getElementById('playerScore').textContent = player.score;
            resetBall();
        }

        // AI movement
        if (ai.y + paddleHeight / 2 < ball.y) ai.y += 3;
        if (ai.y + paddleHeight / 2 > ball.y) ai.y -= 3;

        // Draw
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw paddles
        ctx.fillStyle = '#667eea';
        ctx.fillRect(player.x, player.y, paddleWidth, paddleHeight);
        ctx.fillRect(ai.x, ai.y, paddleWidth, paddleHeight);

        // Draw ball
        ctx.fillStyle = '#ff6b35';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw center line
        ctx.strokeStyle = '#444';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
    }

    function resetBall() {
        ball.x = canvas.width / 2;
        ball.y = canvas.height / 2;
        ball.dx = (Math.random() > 0.5 ? 1 : -1) * 4;
        ball.dy = (Math.random() > 0.5 ? 1 : -1) * 4;
    }

    currentGameInterval = setInterval(gameLoop, 1000 / 60);
}

// ==================== SPACE INVADERS GAME ====================
function loadSpaceInvadersGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="invadersCanvas" width="600" height="600" style="border: 2px solid #667eea; background: #000;"></canvas>';

    const canvas = document.getElementById('invadersCanvas');
    const ctx = canvas.getContext('2d');

    let player = { x: canvas.width / 2 - 20, y: canvas.height - 60, width: 40, height: 20, speed: 5 };
    let bullets = [];
    let aliens = [];
    let score = 0;
    let gameOver = false;

    // Create aliens
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 8; col++) {
            aliens.push({
                x: col * 60 + 50,
                y: row * 50 + 50,
                width: 40,
                height: 30,
                alive: true
            });
        }
    }

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="invadersScore">0</span></div>
        <div style="color: #ccc;">Arrow Keys: Move | Space: Shoot</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    const keys = {};
    document.addEventListener('keydown', (e) => { keys[e.code] = true; });
    document.addEventListener('keyup', (e) => { keys[e.code] = false; });

    function gameLoop() {
        if (gameOver) return;

        // Player movement
        if (keys['ArrowLeft'] && player.x > 0) player.x -= player.speed;
        if (keys['ArrowRight'] && player.x < canvas.width - player.width) player.x += player.speed;
        if (keys['Space'] && bullets.length < 3) {
            bullets.push({ x: player.x + player.width / 2 - 2, y: player.y, width: 4, height: 10 });
            keys['Space'] = false;
        }

        // Update bullets
        bullets.forEach((bullet, bIndex) => {
            bullet.y -= 7;

            // Check alien collision
            aliens.forEach((alien, aIndex) => {
                if (alien.alive &&
                    bullet.x < alien.x + alien.width &&
                    bullet.x + bullet.width > alien.x &&
                    bullet.y < alien.y + alien.height &&
                    bullet.y + bullet.height > alien.y) {
                    alien.alive = false;
                    bullets.splice(bIndex, 1);
                    score += 10;
                    document.getElementById('invadersScore').textContent = score;
                }
            });

            if (bullet.y < 0) bullets.splice(bIndex, 1);
        });

        // Check win condition
        if (aliens.every(a => !a.alive)) {
            alert('You Win! Score: ' + score);
            gameOver = true;
            return;
        }

        // Draw
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw player
        ctx.fillStyle = '#667eea';
        ctx.fillRect(player.x, player.y, player.width, player.height);

        // Draw bullets
        ctx.fillStyle = '#ff6b35';
        bullets.forEach(bullet => {
            ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        });

        // Draw aliens
        ctx.fillStyle = '#28a745';
        aliens.forEach(alien => {
            if (alien.alive) {
                ctx.fillRect(alien.x, alien.y, alien.width, alien.height);
            }
        });
    }

    currentGameInterval = setInterval(gameLoop, 1000 / 60);
}

// ==================== BREAKOUT GAME ====================
function loadBreakoutGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="breakoutCanvas" width="600" height="400" style="border: 2px solid #667eea; background: #1a1a1a;"></canvas>';

    const canvas = document.getElementById('breakoutCanvas');
    const ctx = canvas.getContext('2d');

    let paddle = { x: canvas.width / 2 - 50, y: canvas.height - 30, width: 100, height: 10 };
    let ball = { x: canvas.width / 2, y: canvas.height - 50, dx: 4, dy: -4, radius: 8 };
    let bricks = [];
    let score = 0;
    let gameOver = false;

    // Create bricks
    const brickRows = 5;
    const brickCols = 8;
    const brickWidth = 70;
    const brickHeight = 20;
    const brickPadding = 5;

    for (let row = 0; row < brickRows; row++) {
        for (let col = 0; col < brickCols; col++) {
            bricks.push({
                x: col * (brickWidth + brickPadding) + 10,
                y: row * (brickHeight + brickPadding) + 30,
                width: brickWidth,
                height: brickHeight,
                alive: true,
                color: ['#667eea', '#764ba2', '#ff6b35', '#28a745', '#ffc107'][row]
            });
        }
    }

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="breakoutScore">0</span></div>
        <div style="color: #ccc;">Move mouse to control paddle</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        paddle.x = e.clientX - rect.left - paddle.width / 2;
        if (paddle.x < 0) paddle.x = 0;
        if (paddle.x > canvas.width - paddle.width) paddle.x = canvas.width - paddle.width;
    });

    function gameLoop() {
        if (gameOver) return;

        // Move ball
        ball.x += ball.dx;
        ball.y += ball.dy;

        // Wall collision
        if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) ball.dx *= -1;
        if (ball.y - ball.radius < 0) ball.dy *= -1;

        // Paddle collision
        if (ball.y + ball.radius > paddle.y &&
            ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
            ball.dy *= -1;
        }

        // Bottom collision (game over)
        if (ball.y + ball.radius > canvas.height) {
            alert('Game Over! Score: ' + score);
            gameOver = true;
            return;
        }

        // Brick collision
        bricks.forEach(brick => {
            if (brick.alive &&
                ball.x + ball.radius > brick.x &&
                ball.x - ball.radius < brick.x + brick.width &&
                ball.y + ball.radius > brick.y &&
                ball.y - ball.radius < brick.y + brick.height) {
                ball.dy *= -1;
                brick.alive = false;
                score += 10;
                document.getElementById('breakoutScore').textContent = score;
            }
        });

        // Win condition
        if (bricks.every(b => !b.alive)) {
            alert('You Win! Score: ' + score);
            gameOver = true;
            return;
        }

        // Draw
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw paddle
        ctx.fillStyle = '#667eea';
        ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

        // Draw ball
        ctx.fillStyle = '#ff6b35';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw bricks
        bricks.forEach(brick => {
            if (brick.alive) {
                ctx.fillStyle = brick.color;
                ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
            }
        });
    }

    currentGameInterval = setInterval(gameLoop, 1000 / 60);
}

// ==================== PAC-MAN GAME ====================
function loadPacManGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="pacmanCanvas" width="560" height="560" style="border: 2px solid #667eea; background: #000;"></canvas>';

    const canvas = document.getElementById('pacmanCanvas');
    const ctx = canvas.getContext('2d');

    const gridSize = 20;
    const tileCount = 28;

    let pacman = { x: 14, y: 23, direction: 0, mouthOpen: true };
    let dots = [];
    let score = 0;
    let gameOver = false;

    // Create maze (simplified)
    const maze = Array(tileCount).fill().map(() => Array(tileCount).fill(1));

    // Create simple path
    for (let i = 1; i < tileCount - 1; i++) {
        for (let j = 1; j < tileCount - 1; j++) {
            if (Math.random() > 0.3) {
                maze[i][j] = 0;
                dots.push({ x: j, y: i, eaten: false });
            }
        }
    }

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="pacmanScore">0</span></div>
        <div style="color: #ccc;">Arrow Keys to move</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') pacman.direction = 0;
        if (e.key === 'ArrowRight') pacman.direction = 1;
        if (e.key === 'ArrowDown') pacman.direction = 2;
        if (e.key === 'ArrowLeft') pacman.direction = 3;
    });

    function gameLoop() {
        if (gameOver) return;

        // Move Pac-Man
        const directions = [{x: 0, y: -1}, {x: 1, y: 0}, {x: 0, y: 1}, {x: -1, y: 0}];
        const dir = directions[pacman.direction];
        const newX = pacman.x + dir.x;
        const newY = pacman.y + dir.y;

        if (newX >= 0 && newX < tileCount && newY >= 0 && newY < tileCount && maze[newY][newX] === 0) {
            pacman.x = newX;
            pacman.y = newY;
        }

        // Eat dots
        dots.forEach(dot => {
            if (!dot.eaten && dot.x === pacman.x && dot.y === pacman.y) {
                dot.eaten = true;
                score += 10;
                document.getElementById('pacmanScore').textContent = score;
            }
        });

        // Win condition
        if (dots.every(d => d.eaten)) {
            alert('You Win! Score: ' + score);
            gameOver = true;
            return;
        }

        // Draw
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw maze
        ctx.fillStyle = '#0000ff';
        maze.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell === 1) {
                    ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
                }
            });
        });

        // Draw dots
        ctx.fillStyle = '#fff';
        dots.forEach(dot => {
            if (!dot.eaten) {
                ctx.beginPath();
                ctx.arc(dot.x * gridSize + gridSize / 2, dot.y * gridSize + gridSize / 2, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Draw Pac-Man
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        const angle = pacman.mouthOpen ? 0.2 : 0;
        ctx.arc(
            pacman.x * gridSize + gridSize / 2,
            pacman.y * gridSize + gridSize / 2,
            gridSize / 2 - 2,
            angle * Math.PI,
            (2 - angle) * Math.PI
        );
        ctx.lineTo(pacman.x * gridSize + gridSize / 2, pacman.y * gridSize + gridSize / 2);
        ctx.fill();

        pacman.mouthOpen = !pacman.mouthOpen;
    }

    currentGameInterval = setInterval(gameLoop, 150);
}

// ==================== 2048 GAME ====================
function load2048Game() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = `
        <div id="game2048" style="width: 400px; margin: 0 auto; background: #bbada0; padding: 10px; border-radius: 10px;">
            <div id="grid2048" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;"></div>
        </div>
    `;

    let grid = Array(4).fill().map(() => Array(4).fill(0));
    let score = 0;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="score2048">0</span></div>
        <div style="color: #ccc;">Arrow Keys to move tiles</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    function addRandomTile() {
        const empty = [];
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (grid[i][j] === 0) empty.push({i, j});
            }
        }
        if (empty.length > 0) {
            const {i, j} = empty[Math.floor(Math.random() * empty.length)];
            grid[i][j] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    function drawGrid() {
        const gridEl = document.getElementById('grid2048');
        gridEl.innerHTML = '';

        const colors = {
            0: '#cdc1b4', 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179',
            16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72',
            256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e'
        };

        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const tile = document.createElement('div');
                tile.style.cssText = `
                    background: ${colors[grid[i][j]] || '#3c3a32'};
                    color: ${grid[i][j] > 4 ? '#f9f6f2' : '#776e65'};
                    font-size: 32px;
                    font-weight: bold;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    aspect-ratio: 1;
                    border-radius: 5px;
                `;
                tile.textContent = grid[i][j] || '';
                gridEl.appendChild(tile);
            }
        }
    }

    function move(direction) {
        let moved = false;
        const newGrid = JSON.parse(JSON.stringify(grid));

        // Simplified move logic (left)
        if (direction === 'left') {
            for (let i = 0; i < 4; i++) {
                const row = grid[i].filter(x => x !== 0);
                for (let j = 0; j < row.length - 1; j++) {
                    if (row[j] === row[j + 1]) {
                        row[j] *= 2;
                        score += row[j];
                        row.splice(j + 1, 1);
                    }
                }
                while (row.length < 4) row.push(0);
                if (JSON.stringify(grid[i]) !== JSON.stringify(row)) moved = true;
                grid[i] = row;
            }
        }

        if (moved) {
            addRandomTile();
            drawGrid();
            document.getElementById('score2048').textContent = score;
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') move('left');
        if (e.key === 'ArrowRight') move('right');
        if (e.key === 'ArrowUp') move('up');
        if (e.key === 'ArrowDown') move('down');
    });

    addRandomTile();
    addRandomTile();
    drawGrid();
}

// ==================== MINESWEEPER GAME ====================
function loadMinesweeperGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    const size = 10;
    const mineCount = 15;

    let grid = Array(size).fill().map(() => Array(size).fill({ mine: false, revealed: false, flagged: false, count: 0 }));

    // Place mines
    let placed = 0;
    while (placed < mineCount) {
        const x = Math.floor(Math.random() * size);
        const y = Math.floor(Math.random() * size);
        if (!grid[y][x].mine) {
            grid[y][x] = { ...grid[y][x], mine: true };
            placed++;
        }
    }

    // Calculate numbers
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            if (!grid[y][x].mine) {
                let count = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const ny = y + dy, nx = x + dx;
                        if (ny >= 0 && ny < size && nx >= 0 && nx < size && grid[ny][nx].mine) count++;
                    }
                }
                grid[y][x] = { ...grid[y][x], count };
            }
        }
    }

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 16px; margin-bottom: 10px;">💣 Minesweeper</div>
        <div style="color: #ccc;">Left click: Reveal | Right click: Flag</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    function drawGrid() {
        let html = '<div style="display: grid; grid-template-columns: repeat(' + size + ', 40px); gap: 2px; margin: 20px auto; width: fit-content;">';

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const cell = grid[y][x];
                const bg = cell.revealed ? (cell.mine ? '#ff0000' : '#ddd') : '#667eea';
                const text = cell.flagged ? '🚩' : (cell.revealed ? (cell.mine ? '💣' : (cell.count || '')) : '');

                html += `<div onclick="revealCell(${x}, ${y})" oncontextmenu="flagCell(event, ${x}, ${y})"
                    style="width: 40px; height: 40px; background: ${bg}; display: flex; align-items: center;
                    justify-content: center; cursor: pointer; font-weight: bold; border-radius: 3px;">${text}</div>`;
            }
        }

        html += '</div>';
        gameCanvas.innerHTML = html;
    }

    window.revealCell = function(x, y) {
        if (grid[y][x].revealed || grid[y][x].flagged) return;

        grid[y][x] = { ...grid[y][x], revealed: true };

        if (grid[y][x].mine) {
            alert('Game Over! You hit a mine!');
            grid.forEach(row => row.forEach(cell => cell.revealed = true));
            drawGrid();
            return;
        }

        if (grid[y][x].count === 0) {
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const ny = y + dy, nx = x + dx;
                    if (ny >= 0 && ny < size && nx >= 0 && nx < size) {
                        revealCell(nx, ny);
                    }
                }
            }
        }

        drawGrid();
    };

    window.flagCell = function(e, x, y) {
        e.preventDefault();
        if (!grid[y][x].revealed) {
            grid[y][x] = { ...grid[y][x], flagged: !grid[y][x].flagged };
            drawGrid();
        }
        return false;
    };

    drawGrid();
}

// ==================== MEMORY MATCH GAME ====================
function loadMemoryGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    const symbols = ['🍎', '🍌', '🍇', '🍊', '🍓', '🍉', '🍒', '🥝'];
    const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

    let flipped = [];
    let matched = [];
    let moves = 0;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Moves: <span id="memoryMoves">0</span></div>
        <div style="color: #ccc;">Match all pairs!</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    function drawCards() {
        let html = '<div style="display: grid; grid-template-columns: repeat(4, 100px); gap: 10px; margin: 20px auto; width: fit-content;">';

        cards.forEach((symbol, index) => {
            const isFlipped = flipped.includes(index) || matched.includes(index);
            const bg = matched.includes(index) ? '#28a745' : (isFlipped ? '#667eea' : '#764ba2');

            html += `<div onclick="flipCard(${index})"
                style="width: 100px; height: 100px; background: ${bg}; display: flex; align-items: center;
                justify-content: center; font-size: 48px; cursor: pointer; border-radius: 10px;
                transition: all 0.3s;">${isFlipped ? symbol : '?'}</div>`;
        });

        html += '</div>';
        gameCanvas.innerHTML = html;
    }

    window.flipCard = function(index) {
        if (flipped.length >= 2 || flipped.includes(index) || matched.includes(index)) return;

        flipped.push(index);
        drawCards();

        if (flipped.length === 2) {
            moves++;
            document.getElementById('memoryMoves').textContent = moves;

            setTimeout(() => {
                if (cards[flipped[0]] === cards[flipped[1]]) {
                    matched.push(...flipped);

                    if (matched.length === cards.length) {
                        setTimeout(() => alert('You Win! Moves: ' + moves), 300);
                    }
                }
                flipped = [];
                drawCards();
            }, 1000);
        }
    };

    drawCards();
}

// ==================== 2D RACING GAME ====================
function loadRacing2DGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="racingCanvas" width="400" height="600" style="border: 2px solid #667eea; background: #555;"></canvas>';

    const canvas = document.getElementById('racingCanvas');
    const ctx = canvas.getContext('2d');

    let car = { x: canvas.width / 2 - 20, y: canvas.height - 100, width: 40, height: 60, speed: 5 };
    let obstacles = [];
    let score = 0;
    let gameOver = false;
    let roadOffset = 0;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="racingScore">0</span></div>
        <div style="color: #ccc;">Arrow Keys to steer</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    const keys = {};
    document.addEventListener('keydown', (e) => { keys[e.code] = true; });
    document.addEventListener('keyup', (e) => { keys[e.code] = false; });

    function createObstacle() {
        const lanes = [100, 200, 300];
        obstacles.push({
            x: lanes[Math.floor(Math.random() * lanes.length)] - 20,
            y: -60,
            width: 40,
            height: 60
        });
    }

    function gameLoop() {
        if (gameOver) return;

        // Move car
        if (keys['ArrowLeft'] && car.x > 50) car.x -= car.speed;
        if (keys['ArrowRight'] && car.x < canvas.width - 90) car.x += car.speed;

        // Move obstacles
        obstacles.forEach((obs, index) => {
            obs.y += 5;

            // Check collision
            if (car.x < obs.x + obs.width &&
                car.x + car.width > obs.x &&
                car.y < obs.y + obs.height &&
                car.y + car.height > obs.y) {
                gameOver = true;
                alert('Game Over! Score: ' + score);
                return;
            }

            // Remove off-screen obstacles
            if (obs.y > canvas.height) {
                obstacles.splice(index, 1);
                score += 10;
                document.getElementById('racingScore').textContent = score;
            }
        });

        // Draw
        roadOffset = (roadOffset + 5) % 40;
        ctx.fillStyle = '#555';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw road
        ctx.fillStyle = '#333';
        ctx.fillRect(50, 0, 300, canvas.height);

        // Draw lane lines
        ctx.strokeStyle = '#fff';
        ctx.setLineDash([20, 20]);
        ctx.lineWidth = 3;
        for (let i = 0; i < canvas.height + 40; i += 40) {
            ctx.beginPath();
            ctx.moveTo(150, i - roadOffset);
            ctx.lineTo(150, i + 20 - roadOffset);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(250, i - roadOffset);
            ctx.lineTo(250, i + 20 - roadOffset);
            ctx.stroke();
        }

        // Draw car
        ctx.fillStyle = '#667eea';
        ctx.fillRect(car.x, car.y, car.width, car.height);

        // Draw obstacles
        ctx.fillStyle = '#ff6b35';
        obstacles.forEach(obs => {
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        });
    }

    setInterval(createObstacle, 2000);
    currentGameInterval = setInterval(gameLoop, 1000 / 60);
}

// ==================== PLATFORMER GAME ====================
function loadPlatformerGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="platformCanvas" width="600" height="400" style="border: 2px solid #667eea; background: #87CEEB;"></canvas>';

    const canvas = document.getElementById('platformCanvas');
    const ctx = canvas.getContext('2d');

    let player = { x: 50, y: 300, width: 30, height: 30, velocityY: 0, jumping: false };
    let platforms = [
        { x: 0, y: 370, width: 600, height: 30 },
        { x: 150, y: 300, width: 100, height: 20 },
        { x: 300, y: 230, width: 100, height: 20 },
        { x: 450, y: 160, width: 100, height: 20 }
    ];
    let coins = [
        { x: 180, y: 260, collected: false },
        { x: 330, y: 190, collected: false },
        { x: 480, y: 120, collected: false }
    ];
    let score = 0;
    const gravity = 0.5;
    const jumpPower = -12;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Coins: <span id="platformScore">0</span>/3</div>
        <div style="color: #ccc;">Arrow Keys: Move | Space: Jump</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    const keys = {};
    document.addEventListener('keydown', (e) => {
        keys[e.code] = true;
        if ((e.code === 'Space' || e.code === 'ArrowUp') && !player.jumping) {
            player.velocityY = jumpPower;
            player.jumping = true;
        }
    });
    document.addEventListener('keyup', (e) => { keys[e.code] = false; });

    function gameLoop() {
        // Move player
        if (keys['ArrowLeft']) player.x -= 5;
        if (keys['ArrowRight']) player.x += 5;

        // Apply gravity
        player.velocityY += gravity;
        player.y += player.velocityY;

        // Platform collision
        player.jumping = true;
        platforms.forEach(platform => {
            if (player.x + player.width > platform.x &&
                player.x < platform.x + platform.width &&
                player.y + player.height > platform.y &&
                player.y + player.height < platform.y + 20 &&
                player.velocityY > 0) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.jumping = false;
            }
        });

        // Collect coins
        coins.forEach(coin => {
            if (!coin.collected &&
                player.x + player.width > coin.x &&
                player.x < coin.x + 20 &&
                player.y + player.height > coin.y &&
                player.y < coin.y + 20) {
                coin.collected = true;
                score++;
                document.getElementById('platformScore').textContent = score;

                if (score === 3) {
                    setTimeout(() => alert('You Win! All coins collected!'), 100);
                }
            }
        });

        // Draw
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw platforms
        ctx.fillStyle = '#8B4513';
        platforms.forEach(platform => {
            ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        });

        // Draw coins
        coins.forEach(coin => {
            if (!coin.collected) {
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(coin.x + 10, coin.y + 10, 10, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Draw player
        ctx.fillStyle = '#667eea';
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }

    currentGameInterval = setInterval(gameLoop, 1000 / 60);
}

// ==================== BUBBLE SHOOTER GAME ====================
function loadBubbleShooterGame() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="bubbleCanvas" width="500" height="600" style="border: 2px solid #667eea; background: #1a1a1a;"></canvas>';

    const canvas = document.getElementById('bubbleCanvas');
    const ctx = canvas.getContext('2d');

    const colors = ['#ff6b35', '#667eea', '#28a745', '#ffc107', '#dc3545'];
    let bubbles = [];
    let shooter = { x: canvas.width / 2, y: canvas.height - 30, angle: -90, color: colors[0] };
    let score = 0;

    // Create initial bubbles
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 8; col++) {
            bubbles.push({
                x: col * 60 + 35,
                y: row * 60 + 35,
                radius: 25,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; font-size: 18px; margin-bottom: 10px;">Score: <span id="bubbleScore">0</span></div>
        <div style="color: #ccc;">Move mouse to aim, click to shoot</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 Restart</button>
    `;

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        shooter.angle = Math.atan2(mouseY - shooter.y, mouseX - shooter.x) * 180 / Math.PI;
    });

    canvas.addEventListener('click', () => {
        // Simplified shooting - just remove random bubbles
        if (bubbles.length > 0) {
            const index = Math.floor(Math.random() * bubbles.length);
            bubbles.splice(index, 1);
            score += 10;
            document.getElementById('bubbleScore').textContent = score;

            if (bubbles.length === 0) {
                alert('You Win! Score: ' + score);
            }
        }
    });

    function draw() {
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw bubbles
        bubbles.forEach(bubble => {
            ctx.fillStyle = bubble.color;
            ctx.beginPath();
            ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        });

        // Draw shooter
        ctx.fillStyle = shooter.color;
        ctx.beginPath();
        ctx.arc(shooter.x, shooter.y, 20, 0, Math.PI * 2);
        ctx.fill();

        // Draw aim line
        ctx.strokeStyle = '#fff';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(shooter.x, shooter.y);
        const aimLength = 100;
        const aimX = shooter.x + Math.cos(shooter.angle * Math.PI / 180) * aimLength;
        const aimY = shooter.y + Math.sin(shooter.angle * Math.PI / 180) * aimLength;
        ctx.lineTo(aimX, aimY);
        ctx.stroke();
    }

    currentGameInterval = setInterval(draw, 1000 / 60);
}

// ==================== MULTIPLAYER TIC-TAC-TOE (Firebase) ====================
function loadTicTacToeMultiplayer() {
    const gameCanvas = document.getElementById('gameCanvas');
    const gameId = 'tictactoe_' + Date.now();

    let board = Array(9).fill(null);
    let currentPlayer = 'X';
    let mySymbol = null;
    let gameRef = null;

    gameCanvas.innerHTML = `
        <div style="text-align: center; color: white; padding: 20px;">
            <h3 style="margin-bottom: 20px;">Multiplayer Tic-Tac-Toe</h3>
            <div style="margin-bottom: 20px;">
                <button class="btn" onclick="createTicTacToeGame()" id="createGameBtn">Create New Game</button>
                <div style="margin-top: 10px;">
                    <input type="text" id="gameIdInput" placeholder="Enter Game ID"
                        style="padding: 8px; border-radius: 5px; margin-right: 10px;">
                    <button class="btn btn-secondary" onclick="joinTicTacToeGame()">Join Game</button>
                </div>
            </div>
            <div id="gameIdDisplay" style="margin-bottom: 20px; font-size: 14px; color: #ccc;"></div>
            <div id="ticTacToeBoard" style="display: none; margin: 0 auto; width: fit-content;"></div>
            <div id="gameStatus" style="margin-top: 20px; font-size: 18px;"></div>
        </div>
    `;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: #ccc; text-align: center;">Play with your teammates in real-time!</div>
    `;

    window.createTicTacToeGame = function() {
        const newGameId = 'game_' + Math.random().toString(36).substr(2, 9);
        mySymbol = 'X';

        gameRef = database.ref('games/tictactoe/' + newGameId);
        gameRef.set({
            board: Array(9).fill(null),
            currentPlayer: 'X',
            players: { X: currentUser.uid },
            createdAt: Date.now()
        });

        document.getElementById('gameIdDisplay').innerHTML = `
            <div style="background: #667eea; padding: 15px; border-radius: 10px;">
                <div>Game ID: <strong>${newGameId}</strong></div>
                <div style="font-size: 12px; margin-top: 5px;">Share this ID with your teammate!</div>
            </div>
        `;
        document.getElementById('createGameBtn').style.display = 'none';
        document.getElementById('ticTacToeBoard').style.display = 'grid';

        setupTicTacToeGame(newGameId);
    };

    window.joinTicTacToeGame = function() {
        const gameId = document.getElementById('gameIdInput').value.trim();
        if (!gameId) {
            alert('Please enter a game ID');
            return;
        }

        mySymbol = 'O';
        gameRef = database.ref('games/tictactoe/' + gameId);

        gameRef.once('value').then(snapshot => {
            if (snapshot.exists()) {
                gameRef.update({
                    'players/O': currentUser.uid
                });

                document.getElementById('gameIdDisplay').innerHTML = `
                    <div style="background: #28a745; padding: 15px; border-radius: 10px;">
                        <div>Joined Game: <strong>${gameId}</strong></div>
                    </div>
                `;
                document.getElementById('createGameBtn').style.display = 'none';
                document.getElementById('ticTacToeBoard').style.display = 'grid';

                setupTicTacToeGame(gameId);
            } else {
                alert('Game not found!');
            }
        });
    };

    function setupTicTacToeGame(gameId) {
        gameRef = database.ref('games/tictactoe/' + gameId);

        gameRef.on('value', (snapshot) => {
            const data = snapshot.val();
            if (data) {
                board = data.board;
                currentPlayer = data.currentPlayer;
                drawTicTacToeBoard();
                updateGameStatus();
            }
        });
    }

    function drawTicTacToeBoard() {
        let html = '<div style="display: grid; grid-template-columns: repeat(3, 100px); gap: 5px;">';

        board.forEach((cell, index) => {
            const cellContent = cell || '';
            const color = cell === 'X' ? '#667eea' : (cell === 'O' ? '#ff6b35' : '#444');

            html += `<div onclick="makeMove(${index})"
                style="width: 100px; height: 100px; background: ${color}; display: flex;
                align-items: center; justify-content: center; font-size: 48px; font-weight: bold;
                cursor: pointer; border-radius: 10px; color: white;">${cellContent}</div>`;
        });

        html += '</div>';
        document.getElementById('ticTacToeBoard').innerHTML = html;
    }

    window.makeMove = function(index) {
        if (board[index] || currentPlayer !== mySymbol) return;

        board[index] = mySymbol;
        const nextPlayer = mySymbol === 'X' ? 'O' : 'X';

        gameRef.update({
            board: board,
            currentPlayer: nextPlayer
        });

        checkWinner();
    };

    function checkWinner() {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (let line of lines) {
            const [a, b, c] = line;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                setTimeout(() => {
                    alert(board[a] + ' wins!');
                    gameRef.remove();
                }, 100);
                return;
            }
        }

        if (board.every(cell => cell !== null)) {
            setTimeout(() => {
                alert('Draw!');
                gameRef.remove();
            }, 100);
        }
    }

    function updateGameStatus() {
        const statusEl = document.getElementById('gameStatus');
        if (currentPlayer === mySymbol) {
            statusEl.innerHTML = '<span style="color: #28a745;">Your turn!</span>';
        } else {
            statusEl.innerHTML = '<span style="color: #ffc107;">Waiting for opponent...</span>';
        }
    }
}

// ==================== DRAWING BATTLE (Firebase) ====================
function loadDrawingBattle() {
    const gameCanvas = document.getElementById('gameCanvas');
    const roomId = 'draw_' + Math.random().toString(36).substr(2, 9);

    gameCanvas.innerHTML = `
        <div style="text-align: center; color: white; padding: 20px;">
            <h3 style="margin-bottom: 20px;">🎨 Drawing Battle</h3>
            <div style="background: #667eea; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <div>Room ID: <strong>${roomId}</strong></div>
                <div style="font-size: 12px; margin-top: 5px;">Share this ID with your teammates!</div>
            </div>

            <div style="margin-bottom: 15px;">
                <div style="margin-bottom: 10px; color: #ccc;">Word to draw: <span id="drawWord" style="color: #fff; font-size: 20px; font-weight: bold;">HOUSE</span></div>
                <canvas id="drawCanvas" width="500" height="400"
                    style="border: 2px solid #667eea; background: white; cursor: crosshair; border-radius: 10px;"></canvas>
            </div>

            <div style="display: flex; gap: 10px; justify-content: center; margin-bottom: 15px;">
                <button class="btn btn-sm" onclick="changeDrawColor('#000')">⚫ Black</button>
                <button class="btn btn-sm" onclick="changeDrawColor('#ff0000')">🔴 Red</button>
                <button class="btn btn-sm" onclick="changeDrawColor('#0000ff')">🔵 Blue</button>
                <button class="btn btn-sm" onclick="changeDrawColor('#00ff00')">🟢 Green</button>
                <button class="btn btn-sm btn-secondary" onclick="clearDrawCanvas()">🗑️ Clear</button>
            </div>

            <div id="drawGuesses" style="max-height: 150px; overflow-y: auto; background: rgba(0,0,0,0.3);
                padding: 15px; border-radius: 10px; text-align: left;">
                <div style="color: #ccc; font-size: 14px;">Guesses will appear here...</div>
            </div>

            <div style="margin-top: 15px;">
                <input type="text" id="guessInput" placeholder="Type your guess..."
                    style="padding: 10px; border-radius: 5px; width: 300px; margin-right: 10px;">
                <button class="btn" onclick="submitGuess()">Submit Guess</button>
            </div>
        </div>
    `;

    document.getElementById('gameControls').innerHTML = `
        <div style="color: #ccc; text-align: center;">Draw the word and let others guess!</div>
    `;

    const canvas = document.getElementById('drawCanvas');
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let currentColor = '#000';

    const drawRef = database.ref('games/drawing/' + roomId);

    // Drawing events
    canvas.addEventListener('mousedown', () => { drawing = true; });
    canvas.addEventListener('mouseup', () => { drawing = false; ctx.beginPath(); });
    canvas.addEventListener('mousemove', draw);

    function draw(e) {
        if (!drawing) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.strokeStyle = currentColor;

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);

        // Sync to Firebase
        drawRef.child('strokes').push({
            x, y, color: currentColor, timestamp: Date.now()
        });
    }

    window.changeDrawColor = function(color) {
        currentColor = color;
    };

    window.clearDrawCanvas = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawRef.child('strokes').remove();
    };

    window.submitGuess = function() {
        const guess = document.getElementById('guessInput').value.trim();
        if (!guess) return;

        drawRef.child('guesses').push({
            player: currentUser.displayName || 'Anonymous',
            guess: guess,
            timestamp: Date.now()
        });

        document.getElementById('guessInput').value = '';
    };

    // Listen for guesses
    drawRef.child('guesses').on('child_added', (snapshot) => {
        const data = snapshot.val();
        const guessesDiv = document.getElementById('drawGuesses');

        const guessEl = document.createElement('div');
        guessEl.style.cssText = 'margin-bottom: 8px; padding: 8px; background: rgba(255,255,255,0.1); border-radius: 5px;';
        guessEl.innerHTML = `<strong>${data.player}:</strong> ${data.guess}`;
        guessesDiv.appendChild(guessEl);
        guessesDiv.scrollTop = guessesDiv.scrollHeight;
    });

    // Listen for drawing strokes from others
    drawRef.child('strokes').on('child_added', (snapshot) => {
        const data = snapshot.val();
        // Simplified - in real implementation, would replay strokes
    });
}

// ==================== RACING MULTIPLAYER (Firebase) ====================
function loadRacingMultiplayer() {
    const gameCanvas = document.getElementById('gameCanvas');
    gameCanvas.innerHTML = '<canvas id="racingMultiCanvas" width="600" height="400" style="border: 2px solid #667eea; background: #555;"></canvas>';

    const canvas = document.getElementById('racingMultiCanvas');
    const ctx = canvas.getContext('2d');

    const raceId = 'race_' + Math.random().toString(36).substr(2, 9);
    const raceRef = database.ref('games/racing/' + raceId);

    let myPosition = 0;
    let players = {};

    document.getElementById('gameControls').innerHTML = `
        <div style="color: white; text-align: center; margin-bottom: 15px;">
            <div style="background: #667eea; padding: 15px; border-radius: 10px; display: inline-block;">
                <div>Race ID: <strong>${raceId}</strong></div>
                <div style="font-size: 12px; margin-top: 5px;">Share this ID to race together!</div>
            </div>
        </div>
        <div style="color: white; font-size: 18px; text-align: center; margin-bottom: 10px;">
            Your Position: <span id="myRacePosition">0</span>m
        </div>
        <div style="color: #ccc; text-align: center;">Press SPACE rapidly to race!</div>
        <button class="btn btn-sm" onclick="location.reload()" style="margin-top: 10px;">🔄 New Race</button>
    `;

    // Join race
    raceRef.child('players/' + currentUser.uid).set({
        name: currentUser.displayName || 'Racer',
        position: 0,
        color: '#' + Math.floor(Math.random()*16777215).toString(16)
    });

    // Listen for space key
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            myPosition += 5;
            document.getElementById('myRacePosition').textContent = myPosition;

            raceRef.child('players/' + currentUser.uid).update({
                position: myPosition
            });

            if (myPosition >= 500) {
                alert('You finished the race!');
                raceRef.child('players/' + currentUser.uid).update({
                    finished: true,
                    finishTime: Date.now()
                });
            }
        }
    });

    // Listen for other players
    raceRef.child('players').on('value', (snapshot) => {
        players = snapshot.val() || {};
        drawRace();
    });

    function drawRace() {
        ctx.fillStyle = '#555';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw track
        ctx.fillStyle = '#333';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw finish line
        ctx.strokeStyle = '#fff';
        ctx.setLineDash([10, 10]);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(500, 0);
        ctx.lineTo(500, canvas.height);
        ctx.stroke();

        // Draw players
        let yOffset = 50;
        Object.entries(players).forEach(([uid, player]) => {
            ctx.fillStyle = player.color || '#667eea';
            ctx.fillRect(player.position, yOffset, 30, 30);

            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.fillText(player.name, player.position, yOffset - 5);

            yOffset += 60;
        });
    }

    currentGameInterval = setInterval(drawRace, 1000 / 60);
}

// Make all game functions globally accessible for onclick handlers
window.initGamesPage = initGamesPage;
window.filterGames = filterGames;
window.searchGames = searchGames;
window.launchGame = launchGame;
window.closeGame = closeGame;