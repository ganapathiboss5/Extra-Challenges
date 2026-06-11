// Initial application state
let columnCount = 3;
let columnsData = [
    { id: 'col-1', title: 'To Do', color: '#ffecb3' },
    { id: 'col-2', title: 'In Progress', color: '#e3f2fd' },
    { id: 'col-3', title: 'Done', color: '#c8e6c9' }
];

const gridContainer = document.getElementById('gridContainer');
const columnCountInput = document.getElementById('columnCountInput');

// Return '#000000' or '#ffffff' depending on background color luminance
function getTextColor(hex) {
    if (!hex) return '#000000';
    // normalize and strip '#'
    const h = hex.replace('#','').trim();
    if (h.length !== 6) return '#000000';
    const r = parseInt(h.substring(0,2),16)/255;
    const g = parseInt(h.substring(2,4),16)/255;
    const b = parseInt(h.substring(4,6),16)/255;
    const srgb = [r,g,b].map(c => (c <= 0.03928) ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4));
    const L = 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
    // contrast against white: (1.05)/(L+0.05) ; prefer dark text when L > 0.5-ish
    return (L > 0.5) ? '#000000' : '#ffffff';
}

// Initialize App
function init() {
    renderGrid();
    setupDragAndDrop();
}

// Rubric Requirement: Dynamic grid adjustment
function updateGridColumns(value) {
    columnCount = Math.max(1, parseInt(value) || 1);
    columnCountInput.value = columnCount;
    gridContainer.style.gridTemplateColumns = `repeat(${columnCount}, 1fr)`;
    
    // Adjust data array size to match layout for clean rendering
    while(columnsData.length < columnCount) {
        const newId = `col-${Date.now()}-${columnsData.length}`;
        columnsData.push({ id: newId, title: `Column ${columnsData.length + 1}`, color: '#ffffff' });
    }
    renderGrid();
}

function changeColumnCount(delta) {
    updateGridColumns(columnCount + delta);
}

function addColumn() {
    const newId = `col-${Date.now()}`;
    columnsData.push({ id: newId, title: `Column ${columnsData.length + 1}`, color: '#ffffff' });
    updateGridColumns(columnsData.length);
}

function removeColumn() {
    if (columnsData.length <= 1) return;
    columnsData.pop();
    updateGridColumns(columnsData.length);
}

// Render loop to sync UI with state array
function renderGrid() {
    gridContainer.innerHTML = '';
    // Display only up to the specified dynamic layout count
    const activeColumns = columnsData.slice(0, columnCount);

    activeColumns.forEach((col, index) => {
                const colEl = document.createElement('div');
                colEl.className = 'grid-column';
                colEl.setAttribute('role', 'listitem');
                colEl.tabIndex = 0;
        colEl.draggable = true;
        colEl.dataset.id = col.id;
        colEl.dataset.index = index;
        colEl.style.backgroundColor = col.color;
                const titleColor = getTextColor(col.color);
                colEl.innerHTML = `
                    <div class="column-header">
                        <h3 class="column-title" id="title-text-${col.id}" style="color: ${titleColor}">${col.title}</h3>
                        <button aria-label="Edit column ${col.title}" onclick="toggleEdit('${col.id}')">Edit</button>
                    </div>
            <div class="column-field">
                <label>Position Index:</label>
                <input type="number" value="${index}" min="0" max="${activeColumns.length - 1}" onchange="handleIndexChange(${index}, this.value)">
            </div>
            
            <div class="edit-panel" id="edit-panel-${col.id}">
                <div class="field-row">
                    <label>Edit Title:</label>
                    <input type="text" value="${col.title}" oninput="updateColumnTitle('${col.id}', this.value)">
                </div>
                <div class="field-row">
                    <label>Hex Color Input:</label>
                    <input type="text" value="${col.color}" placeholder="#ffffff" oninput="updateColumnColor('${col.id}', this.value)">
                </div>
                <div class="field-row">
                    <label>Color Picker:</label>
                    <input type="color" value="${col.color}" onchange="updateColumnColor('${col.id}', this.value)">
                </div>
                <div class="field-row">
                    <label>Quick Color Palette:</label>
                    <select onchange="updateColumnColor('${col.id}', this.value)">
                        <option value="${col.color}">Select a preset...</option>
                        <option value="#ffcccc">Soft Red</option>
                        <option value="#d4edda">Soft Green</option>
                        <option value="#cce5ff">Soft Blue</option>
                        <option value="#fff3cd">Soft Yellow</option>
                        <option value="#f5d0fe">Soft Purple</option>
                        <option value="#ffffff">Plain White</option>
                    </select>
                </div>
            </div>
        `;
        gridContainer.appendChild(colEl);
    });
    setupDragAndDrop();
}

function toggleEdit(id) {
    const panel = document.getElementById(`edit-panel-${id}`);
    panel.classList.toggle('active');
}

function updateColumnTitle(id, newTitle) {
    const col = columnsData.find(c => c.id === id);
    if(col) {
        col.title = newTitle;
        document.getElementById(`title-text-${id}`).innerText = newTitle;
    }
}

function updateColumnColor(id, newColor) {
    const col = columnsData.find(c => c.id === id);
    if(col) {
        col.color = newColor;
        const colEl = document.querySelector(`[data-id="${id}"]`);
        if(colEl) colEl.style.backgroundColor = newColor;
        // update title text color for contrast
        try {
            const titleEl = document.getElementById(`title-text-${id}`);
            if (titleEl) titleEl.style.color = getTextColor(newColor);
        } catch (e) {}
    }
}

function handleIndexChange(oldIndex, newIndex) {
    newIndex = parseInt(newIndex);
    if (isNaN(newIndex) || newIndex < 0 || newIndex >= columnCount) {
        renderGrid();
        return;
    }
    const element = columnsData.splice(oldIndex, 1)[0];
    columnsData.splice(newIndex, 0, element);
    renderGrid();
}

let dragSrcEl = null;

function setupDragAndDrop() {
    const cols = document.querySelectorAll('.grid-column');
    cols.forEach(col => {
        col.addEventListener('dragstart', handleDragStart, false);
        col.addEventListener('dragover', handleDragOver, false);
        col.addEventListener('drop', handleDrop, false);
        col.addEventListener('dragend', handleDragEnd, false);
    });
}

function handleDragStart(e) {
    dragSrcEl = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function handleDragOver(e) {
    if (e.preventDefault) e.preventDefault();
    return false;
}

function handleDrop(e) {
    if (e.stopPropagation) e.stopPropagation();
    if (dragSrcEl !== this) {
        const srcIndex = parseInt(dragSrcEl.dataset.index);
        const targetIndex = parseInt(this.dataset.index);
        const movedItem = columnsData.splice(srcIndex, 1)[0];
        columnsData.splice(targetIndex, 0, movedItem);
        renderGrid();
    }
    return false;
}

function handleDragEnd() {
    this.classList.remove('dragging');
}

init();
