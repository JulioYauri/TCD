const columnMetadata = {

    main: [
        {
            name: "building_id",
            type: "integer",
            description:
                "Identificador único del edificio",
            min: 1,
            max: 1353 
        },

        {
            name: "meter_reading",
            type: "float",
            description:
                "Consumo eléctrico registrado en kWh",
            min: 0.0,
            max: 6596.89
        },

        {
            name: "anomaly",
            type: "binary",
            description:
                "Indica si la observación corresponde a una anomalía",
            min: 0,
            max: 1
        },
        {
            name: "timestamp",
            type: "datetime",
            description:
                "Fecha y hora de la medición",
            min: "202016-01-01 00:00:00", 
            max: "2016-12-31 23:00:00"
        }
    ],

    temporal: [
        {
            name: "hour",
            type: "integer",
            description:
                "Hora del día de la observación",
            min: 0,
            max: 23
        },

        {
            name: "weekday",
            type: "integer",
            description:
                "Día de la semana",
            min: 0,
            max: 6
        },
        { 
            name: "year",
            type: "integer", 
            description: 
                "Año de la observación",
            min: 2016, 
            max: 2016
        },

        { 
            name: "is_holiday",
            type: "binary", 
            description: 
                "Indica si la fecha corresponde a un día festivo",
            min: 0, 
            max: 1
        }
    ],

    climate: [
        {
            name: "air_temperature",
            type: "float",
            description:
                "Temperatura del aire registrada",
            min: -29.9, 
            max: 47.2
        },

        {
            name: "wind_speed",
            type: "float",
            description:
                "Velocidad del viento",
            min: -1.0,
            max: 19.0
        },

        { 
            name: "sea_level_pressure",
            type: "float", 
            description: "Presión atmosférica al nivel del mar",
            min: 967.2, 
            max: 1045.5
        },

        {
            name: "cloud_coverage",
            type: "float",
            description:
                "Cobertura nubosa observada", 
            min: 0, 
            max: 255
        }
    ],

    building: [
        { 
            name: "site_id",
            type: "integer",
            description: "Identificador del sitio o ubicación del edificio",
            min: 0, 
            max: 15
        },
        {
            name: "primary_use",
            type: "categorical",
            description:
                "Uso principal del edificio"
        },

        {
            name: "square_feet",
            type: "integer",
            description:
                "Área total del edificio en pies cuadrados",
            min: 898, 
            max: 484376
        },

        {
            name: "year_built",
            type: "integer",
            description:
                "Año de construcción del edificio (normalizado)",
            min: 0, 
            max: 255
        },

        { 
            name: "floor_count",
            type: "integer", 
            description: "Número de pisos del edificio",
            min: 0, 
            max: 12
        }


    ]
};