from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import duckdb

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

con = duckdb.connect()

# =========================
# BUILDINGS
# =========================

@app.get("/buildings")
def get_buildings():

    query = """
        SELECT DISTINCT
            building_id,
            primary_use
        FROM 'train.parquet'
        ORDER BY building_id
    """

    result = con.execute(query).df()

    return result.to_dict(orient="records")

# =========================
# BUILDING DATA
# =========================

@app.get("/building/{building_id}")
def get_building(building_id: int):

    query = f"""
        SELECT
            timestamp,
            meter_reading,
            anomaly,
            primary_use
        FROM 'train.parquet'
        WHERE building_id = {building_id}
        ORDER BY timestamp
    """

    result = con.execute(query).df()

    return result.to_dict(orient="records")

# para el overview
@app.get("/overview")
def get_overview():

    return {

        "rows": 1749494 ,

        "columns": [

            "building_id",
            "timestamp",
            "meter_reading",
            "anomaly",

            "site_id",
            "primary_use",
            "square_feet",
            "year_built",
            "floor_count",

            "air_temperature",
            "cloud_coverage",
            "dew_temperature",
            "precip_depth_1_hr",
            "sea_level_pressure",
            "wind_direction",
            "wind_speed",

            "hour",
            "weekday",
            "month",
            "year"
        ]
    }

@app.get("/building-consumption")
def building_consumption():

    query = """

        SELECT
            primary_use,
            AVG(meter_reading) AS avg_consumption

        FROM read_parquet('train.parquet')

        GROUP BY primary_use

        ORDER BY avg_consumption DESC

    """
    with duckdb.connect() as con:  
        result = con.execute(query).df()
    
    # result = con.execute(query).df()

    return result.to_dict(
        orient="records"
    )


@app.get("/building-anomalies")
def building_anomalies():

    query = """

        SELECT
            primary_use,
            SUM(anomaly) AS total_anomalies

        FROM read_parquet('train.parquet')

        GROUP BY primary_use

        ORDER BY total_anomalies DESC

    """
    with duckdb.connect() as con:  
        result = con.execute(query).df()
    # result = con.execute(query).df()

    return result.to_dict(
        orient="records"
    )

@app.get("/top-anomalous-buildings")
def top_anomalous_buildings():

    query = """

        SELECT
            building_id,
            primary_use,
            SUM(anomaly) AS anomaly_count

        FROM read_parquet('train.parquet')

        GROUP BY
            building_id,
            primary_use

        ORDER BY anomaly_count DESC

        LIMIT 15

    """
    with duckdb.connect() as con:  
        result = con.execute(query).df()
    
    # result = con.execute(query).df()

    return result.to_dict(
        orient="records"
    )

@app.get("/anomaly-stats")
def anomaly_stats():

    query = """

        SELECT
            COUNT(*) AS total_rows,

            SUM(anomaly) AS total_anomalies,

            COUNT(DISTINCT building_id)
                AS total_buildings

        FROM 'train.parquet'

    """

    with duckdb.connect() as con:

        result = con.execute(query).fetchone()

    return {

        "total_rows": result[0],

        "total_anomalies": result[1],

        "total_buildings": result[2]
    }

@app.get("/anomaly-heatmap")
def anomaly_heatmap():

    query = """

        SELECT

            weekday,
            hour,

            SUM(anomaly)
                AS anomaly_count

        FROM 'train.parquet'

        GROUP BY
            weekday,
            hour

        ORDER BY
            weekday,
            hour

    """

    with duckdb.connect() as con:

        result = con.execute(query).df()

    return result.to_dict(
        orient="records"
    )

@app.get("/anomaly-distribution")
def anomaly_distribution():

    query = """

        SELECT

            LN(meter_reading)
                AS log_reading,

            anomaly

        FROM 'train.parquet'

        WHERE meter_reading > 0

    """

    with duckdb.connect() as con:

        result = con.execute(query).df()

    return result.to_dict(
        orient="records"
    )



################# heatmap final 

@app.get("/calendar-heatmap/{building_id}")
def calendar_heatmap(building_id: int):

    query = f"""

        SELECT

            DATE(timestamp) AS day,

            SUM(anomaly)
                AS anomaly_count,

            AVG(meter_reading)
                AS avg_reading

        FROM 'train.parquet'

        WHERE building_id = {building_id}

        GROUP BY day

        ORDER BY day

    """

    with duckdb.connect() as con:

        result = con.execute(query).df()

    return result.to_dict(
        orient="records"
    )

@app.get("/day-detail/{building_id}/{date}")
def day_detail(
    building_id: int,
    date: str
):

    query = f"""

        SELECT

            timestamp,
            meter_reading,
            anomaly

        FROM 'train.parquet'

        WHERE
            building_id = {building_id}

            AND DATE(timestamp)
                = DATE('{date}')

        ORDER BY timestamp

    """

    with duckdb.connect() as con:

        result = con.execute(query).df()

    return result.to_dict(
        orient="records"
    )