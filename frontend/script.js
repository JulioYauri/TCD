initializeNavigation();
// loadAnomalyAnalysis();
// loadOverview();
// loadBuildingInsights();

const lineSvg = d3.select("#line-chart");

const heatmapSvg = d3.select("#heatmap");

const width = 1200;

const height = 500;

const margin = {
    top: 30,
    right: 30,
    bottom: 50,
    left: 70
};

// =========================
// LOAD BUILDINGS
// =========================
d3.selectAll(".nav-btn")
    .on("click", function () {

        const view =
            d3.select(this)
              .attr("data-view");

        // =====================
        // Active button
        // =====================

        d3.selectAll(".nav-btn")
            .classed("active", false);

        d3.select(this)
            .classed("active", true);

        // =====================
        // Views
        // =====================

        d3.selectAll(".view")
            .style("display", "none");

        d3.select(`#${view}`)
            .style("display", "block");

        // ====================
        // Lazy loading
        // ====================

        if (view === "overview-view") {

            loadOverview();

        }

        else if (
            view === "insights-view"
        ) {

            loadBuildingInsights();

        }

        else if (
            view === "anomaly-view"
        ) {

            loadAnomalyAnalysis();

        }

        else if (
            view === "temporal-view"
        ) {

            loadTemporalView();

        }
    });

async function loadBuildings() {

    const response = await fetch(
        "http://127.0.0.1:8000/buildings"
    );

    const buildings = await response.json();

    const select = d3.select(
        "#building-select"
    );

    select.selectAll("option")
        .data(buildings)
        .enter()
        .append("option")
        .attr("value", d => d.building_id)
        .text(
            d => `${d.building_id} (${d.primary_use})`
        );

    select.property(
        "value",
        buildings[0].building_id
    );

    select.on(
        "change",
        updateDashboard
    );

    updateDashboard();
}

// =========================
// UPDATE DASHBOARD
// =========================

async function updateDashboard() {

    const buildingId = d3.select(
        "#building-select"
    ).property("value");

    const response = await fetch(
        `http://127.0.0.1:8000/building/${buildingId}`
    );

    const data = await response.json();

    data.forEach(d => {

        d.timestamp = new Date(d.timestamp);

        d.meter_reading = +d.meter_reading;

        d.anomaly = +d.anomaly;
    });

    updateMetadata(data);

    drawLineChart(data);

    drawHeatmap(data);
}

// =========================
// METADATA
// =========================

function updateMetadata(data) {

    d3.select("#primary-use")
        .text(data[0].primary_use);

    const anomalyCount = data.filter(
        d => d.anomaly === 1
    ).length;

    d3.select("#anomaly-count")
        .text(anomalyCount);
}

// =========================
// LINE CHART
// =========================

function drawLineChart(data) {

    lineSvg.selectAll("*").remove();

    const x = d3.scaleTime()
        .domain(d3.extent(data, d => d.timestamp))
        .range([
            margin.left,
            width - margin.right
        ]);

    const y = d3.scaleLinear()
        .domain([
            0,
            d3.max(data, d => d.meter_reading)
        ])
        .nice()
        .range([
            height - margin.bottom,
            margin.top
        ]);

    lineSvg.append("g")
        .attr(
            "transform",
            `translate(0,${height - margin.bottom})`
        )
        .call(d3.axisBottom(x));

    lineSvg.append("g")
        .attr(
            "transform",
            `translate(${margin.left},0)`
        )
        .call(d3.axisLeft(y));

    const line = d3.line()
        .x(d => x(d.timestamp))
        .y(d => y(d.meter_reading));

    lineSvg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "steelblue")
        .attr("stroke-width", 1.5)
        .attr("opacity", 0.5)
        .attr("d", line);

    const anomalies = data.filter(
        d => d.anomaly === 1
    );

    lineSvg.selectAll("circle")
        .data(anomalies)
        .enter()
        .append("circle")
        .attr("cx", d => x(d.timestamp))
        .attr("cy", d => y(d.meter_reading))
        .attr("r", 3)
        .attr("fill", "red");
}

// =========================
// HEATMAP
// =========================

function drawHeatmap(data) {

    heatmapSvg.selectAll("*").remove();

    data.forEach(d => {

        d.day = d3.timeDay.count(
            d3.timeYear(d.timestamp),
            d.timestamp
        );

        d.hour = d.timestamp.getHours();
    });

    const x = d3.scaleBand()
        .domain(d3.range(366))
        .range([
            margin.left,
            width - margin.right
        ]);

    const y = d3.scaleBand()
        .domain(d3.range(24))
        .range([
            margin.top,
            height - margin.bottom
        ]);

    const color = d3.scaleSequential(
        d3.interpolateViridis
    ).domain([
        0,
        d3.max(data, d => d.meter_reading)
    ]);

    heatmapSvg.selectAll("rect")
        .data(data)
        .enter()
        .append("rect")
        .attr("x", d => x(d.day))
        .attr("y", d => y(d.hour))
        .attr("width", x.bandwidth())
        .attr("height", y.bandwidth())
        .attr("fill", d =>
            color(d.meter_reading)
        );

    heatmapSvg.append("g")
        .attr(
            "transform",
            `translate(0,${height - margin.bottom})`
        )
        .call(d3.axisBottom(x).tickValues([]));

    heatmapSvg.append("g")
        .attr(
            "transform",
            `translate(${margin.left},0)`
        )
        .call(d3.axisLeft(y));
}

// =========================

loadBuildings();

function initializeNavigation() {

    const buttons = d3.selectAll(".nav-btn");

    buttons.on("click", function() {

        const viewId = this.dataset.view;

        d3.selectAll(".view")
            .classed("active-view", false);

        d3.select(`#${viewId}`)
            .classed("active-view", true);

        buttons.classed("active", false);

        d3.select(this)
            .classed("active", true);
    });
}

async function loadOverview() {

    const response = await fetch(
        "http://127.0.0.1:8000/overview"
    );

    const overview = await response.json();

    d3.select("#total-rows")
        .text(
            overview.rows.toLocaleString()
        );

    d3.select("#total-columns")
        .text(
            overview.columns.length
        );

    renderColumnGroups();
}

function renderColumnGroups() {

    const container = d3.select(
        "#column-groups"
    );

    Object.entries(columnMetadata)
        .forEach(([groupName, variables]) => {

            const group = container
                .append("div")
                .attr("class", "group");

            group.append("h2")
                .text(groupName);

            variables.forEach(variable => {

                const div = group
                    .append("div")
                    .attr("class", "variable");

                div.append("h3")
                    .text(variable.name);

                div.append("p")
                    .text(variable.description);

                div.append("p")
                    .html(
                        `<strong>Type:</strong> ${variable.type}`
                    );

                if (variable.min !== undefined) {

                    div.append("p")
                        .html(
                            `<strong>Range:</strong> ${variable.min} - ${variable.max}`
                        );
                }
            });
        });
}

async function loadBuildingInsights() {

    const consumptionResponse = await fetch(
        "http://127.0.0.1:8000/building-consumption"
    );

    const consumptionData =
        await consumptionResponse.json();

    drawConsumptionChart(
        consumptionData
    );

    const anomalyResponse = await fetch(
        "http://127.0.0.1:8000/building-anomalies"
    );

    const anomalyData =
        await anomalyResponse.json();

    drawAnomalyChart(
        anomalyData
    );

    const topResponse = await fetch(
        "http://127.0.0.1:8000/top-anomalous-buildings"
    );

    const topBuildings =
        await topResponse.json();

    renderTopBuildings(
        topBuildings
    );
}

function drawConsumptionChart(data) {

    const svg = d3.select(
        "#consumption-chart"
    );

    svg.selectAll("*").remove();

    const width = 1000;
    const height = 500;

    const x = d3.scaleBand()
        .domain(
            data.map(d => d.primary_use)
        )
        .range([80, width - 30])
        .padding(0.2);

    const y = d3.scaleLinear()
        .domain([
            0,
            d3.max(
                data,
                d => d.avg_consumption
            )
        ])
        .nice()
        .range([height - 50, 30]);

    svg.append("g")
        .attr(
            "transform",
            `translate(0,${height - 50})`
        )
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr(
            "transform",
            "rotate(-30)"
        )
        .style("text-anchor", "end");

    svg.append("g")
        .attr(
            "transform",
            "translate(80,0)"
        )
        .call(d3.axisLeft(y));

    svg.selectAll("rect")
        .data(data)
        .enter()
        .append("rect")
        .attr("x",
            d => x(d.primary_use)
        )
        .attr("y",
            d => y(d.avg_consumption)
        )
        .attr("width",
            x.bandwidth()
        )
        .attr("height",
            d => height - 50 - y(d.avg_consumption)
        )
        .attr("fill", "steelblue");
}

function drawAnomalyChart(data) {

    const svg = d3.select(
        "#anomaly-chart"
    );

    svg.selectAll("*").remove();

    const width = 1000;
    const height = 500;

    const x = d3.scaleBand()
        .domain(
            data.map(d => d.primary_use)
        )
        .range([80, width - 30])
        .padding(0.2);

    const y = d3.scaleLinear()
        .domain([
            0,
            d3.max(
                data,
                d => d.total_anomalies
            )
        ])
        .nice()
        .range([height - 50, 30]);

    svg.append("g")
        .attr(
            "transform",
            `translate(0,${height - 50})`
        )
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr(
            "transform",
            "rotate(-30)"
        )
        .style("text-anchor", "end");

    svg.append("g")
        .attr(
            "transform",
            "translate(80,0)"
        )
        .call(d3.axisLeft(y));

    svg.selectAll("rect")
        .data(data)
        .enter()
        .append("rect")
        .attr("x",
            d => x(d.primary_use)
        )
        .attr("y",
            d => y(d.total_anomalies)
        )
        .attr("width",
            x.bandwidth()
        )
        .attr("height",
            d => height - 50 - y(d.total_anomalies)
        )
        .attr("fill", "tomato");
}

function renderTopBuildings(data) {

    const container = d3.select(
        "#top-buildings"
    );

    container.selectAll("*").remove();

    data.forEach(d => {

        const card = container
            .append("div")
            .attr("class", "building-card");

        card.append("h3")
            .text(
                `Building ${d.building_id}`
            );

        card.append("p")
            .text(
                `Tipo: ${d.primary_use}`
            );

        card.append("p")
            .text(
                `Anomalías: ${d.anomaly_count}`
            );
    });
}

async function loadAnomalyAnalysis() {

    // =====================
    // KPI
    // =====================

    const statsResponse = await fetch(
        "http://127.0.0.1:8000/anomaly-stats"
    );

    const stats =
        await statsResponse.json();

    d3.select("#kpi-anomalies")
        .text(
            stats.total_anomalies
                .toLocaleString()
        );

    d3.select("#kpi-buildings")
        .text(
            stats.total_buildings
        );

    const ratio = (
        stats.total_anomalies
        / stats.total_rows
        * 100
    ).toFixed(2);

    d3.select("#kpi-ratio")
        .text(`${ratio}%`);

    // =====================
    // HEATMAP
    // =====================

    const heatmapResponse = await fetch(
        "http://127.0.0.1:8000/anomaly-heatmap"
    );

    const heatmapData =
        await heatmapResponse.json();

    drawAnomalyHeatmap(
        heatmapData
    );

    // =====================
    // DISTRIBUTION
    // =====================

    const distResponse = await fetch(
        "http://127.0.0.1:8000/anomaly-distribution"
    );

    const distData =
        await distResponse.json();

    drawDistributionChart(
        distData
    );
}

function drawAnomalyHeatmap(data) {

    const svg = d3.select(
        "#anomaly-heatmap"
    );

    svg.selectAll("*").remove();

    const width = 900;
    const height = 500;

    const x = d3.scaleBand()
        .domain(d3.range(24))
        .range([80, width - 30]);

    const y = d3.scaleBand()
        .domain(d3.range(7))
        .range([30, height - 50]);

    const color = d3.scaleSequential(
        d3.interpolateReds
    )
    .domain([
        0,
        d3.max(
            data,
            d => d.anomaly_count
        )
    ]);

    svg.selectAll("rect")
        .data(data)
        .enter()
        .append("rect")
        .attr("x",
            d => x(d.hour)
        )
        .attr("y",
            d => y(d.weekday)
        )
        .attr("width",
            x.bandwidth()
        )
        .attr("height",
            y.bandwidth()
        )
        .attr("fill",
            d => color(d.anomaly_count)
        );

    svg.append("g")
        .attr(
            "transform",
            `translate(0,${height - 50})`
        )
        .call(d3.axisBottom(x));

    svg.append("g")
        .attr(
            "transform",
            "translate(80,0)"
        )
        .call(d3.axisLeft(y));
}

function drawDistributionChart(data) {

    const svg = d3.select(
        "#distribution-chart"
    );

    svg.selectAll("*").remove();

    const width = 1000;
    const height = 500;

    const margin = {
        top: 30,
        right: 30,
        bottom: 50,
        left: 60
    };

    // =====================
    // Separar clases
    // =====================

    const normal = data.filter(
        d => d.anomaly === 0
    );

    const anomaly = data.filter(
        d => d.anomaly === 1
    );

    // =====================
    // Escalas
    // =====================

    const x = d3.scaleLinear()
        .domain(
            d3.extent(
                data,
                d => d.log_reading
            )
        )
        .nice()
        .range([
            margin.left,
            width - margin.right
        ]);

    // =====================
    // Bins
    // =====================

    const histogram = d3.bin()
        .domain(x.domain())
        .thresholds(60)
        .value(d => d.log_reading);

    const normalBins =
        histogram(normal);

    const anomalyBins =
        histogram(anomaly);
        
    const normalTotal = d3.sum(
        normalBins,
        d => d.length
    );

    const anomalyTotal = d3.sum(
        anomalyBins,
        d => d.length
    );

    normalBins.forEach(d => {
        d.density = d.length / normalTotal;
    });

    anomalyBins.forEach(d => {
        d.density = d.length / anomalyTotal;
    });
    // =====================
    // Y scale
    // =====================

    const y = d3.scaleLinear()
        .domain([
            0,
            d3.max([
                d3.max(
                    normalBins,
                    d => d.density
                ),
                d3.max(
                    anomalyBins,
                    d => d.density
                )
            ])
        ])
        .nice()
        .range([
            height - margin.bottom,
            margin.top
        ]);

    // =====================
    // Axes
    // =====================

    svg.append("g")
        .attr(
            "transform",
            `translate(0,${height - margin.bottom})`
        )
        .call(d3.axisBottom(x));

    svg.append("g")
        .attr(
            "transform",
            `translate(${margin.left},0)`
        )
        .call(d3.axisLeft(y));

    // =====================
    // AREA GENERATOR
    // =====================


    const area = d3.area()

        .x(d =>
            x(
                (d.x0 + d.x1) / 2
            )
        )

        .y0(height - margin.bottom)

        .y1(d => y(d.density))
        .curve(d3.curveCatmullRom)
    // =====================
    // NORMAL
    // =====================

    svg.append("path")
        .datum(normalBins)
        .attr("fill", "steelblue")
        .attr("opacity", 0.4)
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("d", area);

    // =====================
    // ANOMALIES
    // =====================

    svg.append("path")
        .datum(anomalyBins)
        .attr("fill", "red")
        .attr("opacity", 0.4)
        .attr("stroke", "red")
        .attr("stroke-width", 2)
        .attr("d", area);

    // =====================
    // Labels
    // =====================

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 10)
        .attr("text-anchor", "middle")
        .text("log(meter_reading)");

    svg.append("text")
        .attr(
            "transform",
            "rotate(-90)"
        )
        .attr("x", -height / 2)
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .text("Density");
}

// =========================
// TEMPORAL PATTERNS
// =========================

let temporalBuilding = null;

// =========================
// INIT
// =========================


async function loadTemporalView() {
    
    const response = await fetch(
        "http://127.0.0.1:8000/buildings"
    );

    const buildings = await response.json();

    const select = d3.select(
        "#temporal-building-select"
    );

    select.selectAll("option")
        .data(buildings)
        .enter()
        .append("option")
        .attr("value", d => d.building_id)
        .text(d =>
            `Building ${d.building_id} (${d.primary_use})`
        );
        
    temporalBuilding =
        buildings[0].building_id;

    select.on("change", function () {

        temporalBuilding = this.value;
        
        loadCalendarHeatmap(
            temporalBuilding
        );
    });

    loadCalendarHeatmap(
        temporalBuilding
    );
}

// =========================
// LOAD HEATMAP
// =========================

async function loadCalendarHeatmap(
    buildingId
) {

    const response = await fetch(

        `http://127.0.0.1:8000/calendar-heatmap/${buildingId}`

    );

    const data = await response.json();

    drawCalendarHeatmap(
        data,
        buildingId
    );
}

// =========================
// CALENDAR HEATMAP
// =========================

function drawCalendarHeatmap(
    data,
    buildingId
) {

    const svg = d3.select(
        "#calendar-heatmap"
    );
    const width = 1100;
    const height = 100;
    svg
        .attr("width", width)
        .attr("height", height);

    svg.selectAll("*").remove();


    const cellSize = 14;

    // =====================
    // Parse dates
    // =====================

    data.forEach(d => {

        d.date = new Date(d.day);
        
        d.week =
            d3.timeWeek.count(
                d3.timeYear(d.date),
                d.date
            );

        d.weekday =
            d.date.getDay();
    });

    // =====================
    // Color scale
    // =====================

    const color = d3.scaleSequential(
        d3.interpolateReds
    )
    .domain([
        0,
        d3.max(
            data,
            d => d.anomaly_count
        )
    ]);

    // =====================
    // Draw cells
    // =====================

    svg.selectAll("rect")
        .data(data)
        .enter()
        .append("rect")

        .attr("x",
            d => d.week * cellSize + 50
        )

        .attr("y",
            d => d.weekday * cellSize + 20
        )

        .attr("width",
            cellSize - 2
        )

        .attr("height",
            cellSize - 2
        )
        
        .attr("fill",
            d => color(d.anomaly_count)
        )

        .style("cursor", "pointer")

        // =====================
        // TOOLTIP
        // =====================

        .append("title")

        .text(d =>

            `${d.day}
            Anomalies: ${d.anomaly_count}`

        );

    // =====================
    // CLICK INTERACTION
    // =====================

    svg.selectAll("rect")

        .on("click", (event, d) => {

            loadDayDetail(
                buildingId,
                d.day
            );

        });
        
    // =====================
    // Weekday labels
    // =====================
    
    const weekdays = [
        "Sun",
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat"
    ];

    svg.selectAll(".weekday-label")
        .data(weekdays)
        .enter()
        .append("text")

        .attr("x", 10)
        
        .attr("y",
            (d, i) =>
                i * cellSize + 30
        )

        .text(d => d)

        .style("font-size", "12px");

        // month labels 

        const months = d3.timeMonths(
            new Date(2016, 0, 1),
            new Date(2017, 0, 1)
        );

        svg.selectAll(".month-label")

            .data(months)

            .enter()

            .append("text")

            .attr("class", "month-label")

            .attr("x", d => {

                const week =
                    d3.timeWeek.count(
                        d3.timeYear(d),
                        d
                    );

                return week * cellSize + 50;
            })

            .attr("y", 12)

            .text(d =>
                d3.timeFormat("%b")(d)
            )

            .style("font-size", "11px");
}

// =========================
// LOAD DAY DETAIL
// =========================

async function loadDayDetail(
    buildingId,
    date
) {
    
    const response = await fetch(

        `http://127.0.0.1:8000/day-detail/${buildingId}/${date}`

    );

    const data = await response.json();

    drawDailyChart(data);
}

// =========================
// DAILY CHART
// =========================

function drawDailyChart(data) {

    const svg = d3.select(
        "#daily-chart"
    );
    
    svg.selectAll("*").remove();

    const width = 1000;
    const height = 500;
    
    const margin = {
        top: 30,
        right: 30,
        bottom: 50,
        left: 60
    };
    
    // =====================
    // Parse timestamps
    // =====================

    data.forEach(d => {
        
        d.time = new Date(d.timestamp);

        d.meter_reading =
        +d.meter_reading;
    });

    // =====================
    // Scales
    // =====================
    
    const x = d3.scaleTime()

        .domain(
            d3.extent(
                data,
                d => d.time
            )
        )

        .range([
            margin.left,
            width - margin.right
        ]);

    const y = d3.scaleLinear()

    .domain([
        
            0,

            d3.max(
                data,
                d => d.meter_reading
            )
        ])

        .nice()

        .range([
            height - margin.bottom,
            margin.top
        ]);
        
        // =====================
    // Axes
    // =====================

    svg.append("g")
    
        .attr(
            "transform",
            `translate(0,${height - margin.bottom})`
        )
        
        .call(d3.axisBottom(x));

    svg.append("g")

        .attr(
            "transform",
            `translate(${margin.left},0)`
        )

        .call(d3.axisLeft(y));

    // =====================
    // Line
    // =====================

    const line = d3.line()

        .x(d => x(d.time))

        .y(d =>
            y(d.meter_reading)
        )
        
        .curve(d3.curveMonotoneX);

    svg.append("path")

    .datum(data)

        .attr("fill", "none")

        .attr("stroke", "steelblue")

        .attr("stroke-width", 2)
        
        .attr("opacity", 0.6)

        .attr("d", line);

        // =====================
    // Anomalies
    // =====================

    svg.selectAll(".anomaly-point")

    .data(
            data.filter(
                d => d.anomaly === 1
            )
        )
        
        .enter()

        .append("circle")

        .attr("cx",
            d => x(d.time)
        )

        .attr("cy",
            d => y(d.meter_reading)
        )

        .attr("r", 5)

        .attr("fill", "red")

        .attr("opacity", 0.9);

    // =====================
    // Labels
    // =====================
    
    svg.append("text")

        .attr("x", width / 2)

        .attr("y", height - 10)
        
        .attr("text-anchor", "middle")

        .text("Time");

    svg.append("text")
    
        .attr(
            "transform",
            "rotate(-90)"
        )
        
        .attr("x", -height / 2)

        .attr("y", 20)

        .attr("text-anchor", "middle")

        .text("Meter Reading");
}