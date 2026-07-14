let notesMemory = JSON.parse(localStorage.getItem("workspace_notes")) || [];
let userXP = parseInt(localStorage.getItem("workspace_xp")) || 0;
let editTargetId = null;

// Native Web Audio API synthesis engine (No external media assets required)
function playSound(type) {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'success') {
            osc.frequency.setValueAtTime(587.33, ctx.currentTime); // Note D5
            osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // Note A5
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc.start(); osc.stop(ctx.currentTime + 0.3);
        } else if (type === 'delete') {
            osc.frequency.setValueAtTime(320, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
            osc.start(); osc.stop(ctx.currentTime + 0.2);
        }
    } catch (e) {
        console.warn("Audio Context setup prevented by browser autoplay restrictions.");
    }
}

// Local evaluation algorithmic processor for context-aware messages
function analyzeNotesAndGreet() {
    const aiMessage = document.getElementById('aiMessage');
    if (notesMemory.length === 0) {
        aiMessage.innerText = "💡 Your workspace is empty. Create a task to unlock your productivity points!";
        return;
    }

    const highPriorityCount = notesMemory.filter(n => n.priority === 'High').length;
    const latestNote = notesMemory[0] && notesMemory[0].name ? notesMemory[0].name.toLowerCase() : '';

    if (highPriorityCount > 2) {
        aiMessage.innerText = "⚠️ Careful! You have multiple High-Priority tasks. Focus on knocking them down one by one!";
    } else if (latestNote.includes('study') || latestNote.includes('learn') || latestNote.includes('read')) {
        aiMessage.innerText = "🎓 Knowledge is power! Stay completely locked into your learning goals.";
    } else if (latestNote.includes('code') || latestNote.includes('bug') || latestNote.includes('app')) {
        aiMessage.innerText = "💻 Happy coding! Remember to take short breaks to keep your syntax clean.";
    } else {
        aiMessage.innerText = `🚀 Awesome! You have ${notesMemory.length} active notes in your queue. Keep pushing forward!`;
    }
}

// Calculates and refreshes leveling system metrics
function updateXPDisplay() {
    const level = Math.floor(userXP / 100) + 1;
    const xpInLevel = userXP % 100;
    document.getElementById('scoreDisplay').innerText = `Level ${level} (${xpInLevel}/100 XP)`;
    localStorage.setItem("workspace_xp", userXP);
}

function loadItems() {
    const tbody = document.getElementById('items-table-body');
    tbody.innerHTML = '';

    if (notesMemory.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #94a3b8;">No notes saved yet. Add your first note!</td></tr>`;
        analyzeNotesAndGreet();
        return;
    }

    notesMemory.forEach(item => {
        const row = document.createElement('tr');
        row.style.backgroundColor = item.color || '#ffffff';

        row.innerHTML = `
            <td><code>${item.id}</code></td>
            <td>${escapeHTML(item.name)}</td>
            <td><strong style="color: ${getPriorityColor(item.priority)}">${item.priority}</strong></td>
            <td>
                <button onclick="startEdit(${item.id})" style="background: #3b82f6; color: white; border:none; padding: 6px 12px; border-radius:6px; cursor:pointer; font-weight:600; margin-right:5px;">✏️ Edit</button>
                <button onclick="deleteItem(${item.id})" style="background: #ef4444; color: white; border:none; padding: 6px 12px; border-radius:6px; cursor:pointer; font-weight:600;">🗑️ Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    analyzeNotesAndGreet();
}

document.getElementById('submit-btn').addEventListener('click', () => {
    const nameInput = document.getElementById('item-name');
    const priorityInput = document.getElementById('item-priority');
    const colorInput = document.getElementById('item-color');
    const submitBtn = document.getElementById('submit-btn');

    if (!nameInput.value.trim()) return alert("Note content is required!");

    if (editTargetId !== null) {
        notesMemory = notesMemory.map(item => {
            if (item.id === editTargetId) {
                return { ...item, name: nameInput.value.trim(), priority: priorityInput.value, color: colorInput.value };
            }
            return item;
        });
        editTargetId = null;
        submitBtn.innerText = "Save Item";
        submitBtn.style.backgroundColor = "#3b82f6";
        playSound('success');
    } else {
        const newItem = {
            id: Math.floor(Math.random() * 9000) + 1000,
            name: nameInput.value.trim(),
            priority: priorityInput.value,
            color: colorInput.value
        };
        notesMemory.unshift(newItem);

        // Grant +25 Experience Points per entry creation loop
        userXP += 25;
        playSound('success');
        updateXPDisplay();
    }

    localStorage.setItem("workspace_notes", JSON.stringify(notesMemory));
    nameInput.value = '';
    loadItems();
});

function startEdit(id) {
    const target = notesMemory.find(item => item.id === id);
    if (!target) return;

    document.getElementById('item-name').value = target.name;
    document.getElementById('item-priority').value = target.priority;
    document.getElementById('item-color').value = target.color || '#ffffff';

    editTargetId = id;
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.innerText = "🔄 Update Note";
    submitBtn.style.backgroundColor = "#f59e0b";
}

function deleteItem(id) {
    if (confirm("Are you sure you want to permanently delete this note?")) {
        notesMemory = notesMemory.filter(item => item.id !== id);
        localStorage.setItem("workspace_notes", JSON.stringify(notesMemory));
        playSound('delete');
        loadItems();
    }
}

function getPriorityColor(priority) {
    if (priority === 'High') return '#ef4444';
    if (priority === 'Medium') return '#f59e0b';
    return '#10b981';
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', targetTheme);
    localStorage.setItem('workspace_theme', targetTheme);
    document.getElementById('themeToggle').innerText = targetTheme === 'dark' ? '☀️ Light Mode' : '🌗 Dark Mode';
}

// Global System Renders
const badge = document.getElementById('status-badge');
badge.innerText = '● Live System';
badge.className = 'badge healthy';

const savedTheme = localStorage.getItem('workspace_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
document.getElementById('themeToggle').innerText = savedTheme === 'dark' ? '☀️ Light Mode' : '🌗 Dark Mode';

updateXPDisplay();
loadItems();
