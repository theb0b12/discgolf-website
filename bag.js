let bagChartInstance = null;
let stabilityChartInstance = null;

const typeOrder = {
    "Distance Driver": 1,
    "Fairway Driver": 2,
    "Midrange": 3,
    "Approach Putter": 4,
    "Putting Putter": 5
};

const distinctColors = [
    '#2d5a27', '#c99354', '#d32f2f', '#7b1fa2', '#1976d2', 
    '#e65100', '#00796b', '#c2185b', '#5d4037', '#455a64',
    '#afb42b', '#00bcd4', '#e91e63', '#3f51b5', '#8bc34a'
];

document.addEventListener("DOMContentLoaded", function() {
    renderBag();

    const form = document.getElementById("addDiscForm");
    if (form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();
            addDisc();
        });
    }

    const sortSelect = document.getElementById("discSortSelect");
    if (sortSelect) {
        sortSelect.addEventListener("change", function() {
            renderBag();
        });
    }
});

function getBag() {
    return JSON.parse(localStorage.getItem("discGolfBag")) || [];
}

function saveBag(bag) {
    localStorage.setItem("discGolfBag", JSON.stringify(bag));
}

function addDisc() {
    const name = document.getElementById("discName").value.trim();
    const type = document.getElementById("discType").value;
    const speed = parseFloat(document.getElementById("discSpeed").value);
    const glide = parseFloat(document.getElementById("discGlide").value);
    const turn = parseFloat(document.getElementById("discTurn").value);
    const fade = parseFloat(document.getElementById("discFade").value);

    if (!name || !type || isNaN(speed) || isNaN(glide) || isNaN(turn) || isNaN(fade)) return;

    const bag = getBag();
    // Added a unique ID so deletion always targets the correct disc regardless of sorting order
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    bag.push({ id, name, type, speed, glide, turn, fade });
    saveBag(bag);

    document.getElementById("addDiscForm").reset();
    renderBag();
}

function removeDisc(id) {
    let bag = getBag();
    bag = bag.filter(disc => disc.id !== id);
    saveBag(bag);
    renderBag();
}

function renderBag() {
    let bag = getBag();
    const sortVal = document.getElementById("discSortSelect") ? document.getElementById("discSortSelect").value : "type";

    // Sort a copy of the bag based on user selection
    let sortedBag = [...bag].sort((a, b) => {
        if (sortVal === "type") {
            const orderA = typeOrder[a.type] || 99;
            const orderB = typeOrder[b.type] || 99;
            if (orderA !== orderB) return orderA - orderB;
            return b.speed - a.speed;
        } else if (sortVal === "speed") {
            return b.speed - a.speed;
        } else if (sortVal === "name") {
            return a.name.localeCompare(b.name);
        }
        return 0;
    });

    const listEl = document.getElementById("discList");
    if (!listEl) return;
    
    if (sortedBag.length === 0) {
        listEl.innerHTML = `<p class="no-rounds-text">No discs in bag yet.</p>`;
    } else {
        listEl.innerHTML = "";
        
        // Softened color tags for disc types
        const typeColors = {
            "Distance Driver": "#c62828",    // Softer Red
            "Fairway Driver": "#d84315",     // Softer Orange
            "Midrange": "#388e3c",           // Softer Green
            "Approach Putter": "#1565c0",    // Softer Blue
            "Putting Putter": "#6a1b9a"      // Softer Purple
        };

        sortedBag.forEach((disc) => {
            const badgeColor = typeColors[disc.type] || 'var(--fairway-accent)';
            const item = document.createElement("div");
            item.className = "hole-row";
            item.style.margin = "0";
            item.innerHTML = `
                <div>
                    <strong>${disc.name}</strong> <span style="font-size: 0.75rem; background: ${badgeColor}; color: white; padding: 2px 6px; border-radius: 3px; margin-left: 6px; font-weight: normal;">${disc.type || 'Unknown'}</span>
                    <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">Speed: ${disc.speed} | Glide: ${disc.glide} | Turn: ${disc.turn} | Fade: ${disc.fade}</div>
                </div>
                <button type="button" class="remove-disc-btn" style="background: #a94442; color: white; border: none; padding: 6px 10px; border-radius: 3px; cursor: pointer; font-family: monospace;">X</button>
            `;
            item.querySelector(".remove-disc-btn").addEventListener("click", () => removeDisc(disc.id));
            listEl.appendChild(item);
        });
    }

    renderBagChart(bag);
    renderStabilityChart(bag);
}

function renderStabilityChart(bag) {
    if (stabilityChartInstance) {
        stabilityChartInstance.destroy();
    }

    const ctxCanvas = document.getElementById("stabilityChart");
    if (!ctxCanvas) return;
    const ctx = ctxCanvas.getContext("2d");

    // X-axis: Stability = Turn + Fade
    const dataPoints = bag.map((disc) => {
        const speed = disc.speed || 1;
        const turn = disc.turn || 0;
        const fade = disc.fade || 0;
        const stability = turn + fade;

        return {
            x: stability,
            y: speed,
            discName: disc.name,
            disc: disc
        };
    });

    const pointColors = dataPoints.map((_, index) => distinctColors[index % distinctColors.length]);

    // Custom plugin to draw disc name labels next to each point
    const directLabelPlugin = {
        id: 'directLabelPlugin',
        afterDatasetsDraw(chart) {
            const { ctx, chartArea } = chart;
            ctx.save();
            ctx.font = 'bold 11px monospace';
            ctx.fillStyle = '#1f2d1f';
            ctx.textBaseline = 'middle';

            chart.data.datasets[0].data.forEach((point, index) => {
                const meta = chart.getDatasetMeta(0);
                const element = meta.data[index];
                if (element) {
                    const { x, y } = element.tooltipPosition();
                    // Offset text slightly to the right of the dot
                    ctx.fillText(point.discName, x + 14, y);
                }
            });
            ctx.restore();
        }
    };

    stabilityChartInstance = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Discs',
                data: dataPoints,
                pointRadius: 12,
                pointHoverRadius: 14,
                backgroundColor: pointColors,
                borderColor: pointColors
            }]
        },
        plugins: [directLabelPlugin],
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
                padding: {
                    right: 40 // Adds breathing room on the right for long disc names
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.raw;
                            const d = point.disc;
                            return `${point.discName} (${d.type}): Speed ${d.speed}, Stability ${point.x} (Turn: ${d.turn}, Fade: ${d.fade})`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    position: 'top',
                    title: { display: true, text: 'Stability (Turn + Fade)' },
                    min: -3,
                    max: 4,
                    reverse: true,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                y: {
                    type: 'linear',
                    title: { display: true, text: 'Speed' },
                    min: 1,
                    max: 12,
                    ticks: {
                        stepSize: 1 // Forces every integer speed to have a tick and grid line
                    },
                    grid: { color: 'rgba(0,0,0,0.05)' }
                }
            }
        }
    });
}

function renderBagChart(bag) {
    if (bagChartInstance) {
        bagChartInstance.destroy();
    }

    const ctxCanvas = document.getElementById("bagChart");
    if (!ctxCanvas) return;
    const ctx = ctxCanvas.getContext("2d");

    // Map each disc to its aerodynamically modeled final landing coordinate (end point only)
    const dataPoints = bag.map((disc) => {
        const speed = disc.speed || 1;
        const glide = disc.glide || 3;
        const turn = disc.turn || 0;
        const fade = disc.fade || 0;

        const x1 = 16.4345   // Speed multiplier
        const x2 = 37.1665   // Glide multiplier
        const x3 = 3.9783    // Turn multiplier
        const x4 = 3.4284    // Fade multiplier
        const x5 = 39.5325   // bias

        // Forward distance based calculated numbers
        const distance = (x1 * speed) + (x2 * glide) + (x3 * turn) + (x4 * fade) + x5;

        // Lateral offset (RHBH physics: negative turn = right drift, positive fade = left hook)
        const turnOffset = -turn * (distance / 10);
        const fadeOffset = fade * (distance / 10);
        const lateralX = turnOffset - fadeOffset;

        return {
            x: Math.round(lateralX),
            y: Math.round(distance),
            discName: disc.name,
            disc: disc
        };
    });

    const pointColors = dataPoints.map((_, index) => distinctColors[index % distinctColors.length]);

    bagChartInstance = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Disc End Points',
                data: dataPoints,
                pointRadius: 9,
                pointHoverRadius: 11,
                backgroundColor: pointColors,
                borderColor: pointColors
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.raw;
                            const d = point.disc;
                            const direction = point.x < 0 ? 'Left' : 'Right';
                            return `${point.discName} (${d.type}): ${point.y} ft dist, ${Math.abs(point.x)} ft ${direction} (Spd: ${d.speed}, Gld: ${d.glide}, Trn: ${d.turn}, Fad: ${d.fade})`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    position: 'bottom',
                    title: { display: true, text: '← Left Fade / Right Turn → (ft)' },
                    min: -100,
                    max: 100,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                y: {
                    type: 'linear',
                    title: { display: true, text: 'Distance (ft)' },
                    min: 100,
                    max: 500,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                }
            }
        }
    });
}

document.getElementById('clear-all-discs-btn')?.addEventListener('click', () => {
    if (confirm("Are you sure you want to clear all discs?")) {
        localStorage.removeItem("discGolfBag");
        renderBag();
    }
});