const tableBody = document.getElementById('tableBody');

function createRow(index) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><input type="text" class="sno-input" placeholder="${index}"></td>
        <td><input type="text" list="articleList" class="left-align desc-input" oninput="autoFillSno(this)"></td>
        <td><input type="text" class="gross-input" oninput="calculateRow(this)"></td>
        <td><input type="text" class="stone-input" oninput="calculateRow(this)"></td>
        <td><input type="text" class="purity-input"></td>
        <td><input type="text" class="net-input" oninput="calculateFromNet(this)"></td>
        <td><input type="text" class="value-input" oninput="calculateTotalsOnly()"></td>
    `;
    return tr;
}

// Initialize with 7 rows like the original certificate
for (let i = 1; i <= 7; i++) {
    tableBody.appendChild(createRow(i));
}

function addRow() {
    const count = tableBody.rows.length + 1;
    tableBody.appendChild(createRow(count));
}

// Automatically fills S.No when user starts typing description
function autoFillSno(descInput) {
    const row = descInput.closest('tr');
    const snoInput = row.querySelector('.sno-input');
    if (descInput.value.trim() !== "" && snoInput.value === "") {
        const rowIndex = Array.from(tableBody.rows).indexOf(row) + 1;
        snoInput.value = rowIndex;
    }
}

// Calculates Net Weight & Market Value when Gross or Stone weight is typed
function calculateRow(input) {
    const row = input.closest('tr');
    const rate = parseFloat(document.getElementById('marketRate').value);
    const grossVal = row.querySelector('.gross-input').value.trim();
    const stoneVal = row.querySelector('.stone-input').value.trim();
    const netInput = row.querySelector('.net-input');
    const valInput = row.querySelector('.value-input');

    const gross = parseFloat(grossVal);
    const stone = parseFloat(stoneVal) || 0;

    if (!isNaN(gross) && grossVal !== "") {
        const net = Math.max(0, gross - stone);
        netInput.value = net.toFixed(3);

        if (!isNaN(rate) && rate > 0) {
            valInput.value = Math.round(net * rate);
        }
    }
    calculateTotalsOnly();
}

// Recalculates Market Value if user manually types or edits Net Weight
function calculateFromNet(netInput) {
    const row = netInput.closest('tr');
    const rate = parseFloat(document.getElementById('marketRate').value);
    const net = parseFloat(netInput.value.trim());
    const valInput = row.querySelector('.value-input');

    if (!isNaN(net) && !isNaN(rate) && rate > 0) {
        valInput.value = Math.round(net * rate);
    }
    calculateTotalsOnly();
}

// Updates all rows if Market Rate per gram is changed
function calculateAll() {
    const rate = parseFloat(document.getElementById('marketRate').value);
    if (isNaN(rate) || rate <= 0) return;

    tableBody.querySelectorAll('tr').forEach(row => {
        const net = parseFloat(row.querySelector('.net-input').value.trim());
        const valInput = row.querySelector('.value-input');
        if (!isNaN(net)) {
            valInput.value = Math.round(net * rate);
        }
    });
    calculateTotalsOnly();
}

// Sums only numeric entries in each column for the Total row
function calculateTotalsOnly() {
    let tGross = 0, tStone = 0, tNet = 0, tVal = 0;
    let hasGross = false, hasStone = false, hasNet = false, hasVal = false;

    tableBody.querySelectorAll('tr').forEach(row => {
        const g = parseFloat(row.querySelector('.gross-input').value);
        const s = parseFloat(row.querySelector('.stone-input').value);
        const n = parseFloat(row.querySelector('.net-input').value);
        const v = parseFloat(row.querySelector('.value-input').value);

        if (!isNaN(g)) { tGross += g; hasGross = true; }
        if (!isNaN(s)) { tStone += s; hasStone = true; }
        if (!isNaN(n)) { tNet += n; hasNet = true; }
        if (!isNaN(v)) { tVal += v; hasVal = true; }
    });

    document.getElementById('totalGross').textContent = hasGross ? tGross.toFixed(3) : '';
    document.getElementById('totalStone').textContent = hasStone ? tStone.toFixed(3) : '';
    document.getElementById('totalNet').textContent = hasNet ? tNet.toFixed(3) : '';
    document.getElementById('totalValue').textContent = hasVal ? Math.round(tVal) : '';
}
