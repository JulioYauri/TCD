import pandas as pd

df = pd.read_csv("data/train_features.csv")
df["timestamp"] = pd.to_datetime(df["timestamp"])
df = df.sort_values(["building_id", "timestamp"])
df["meter_reading"] = (
    df.groupby("building_id")["meter_reading"]
      .transform(lambda x: x.fillna(x.median()))
)

print(df.isnull().sum())

df.to_parquet(
    "backend/train.parquet",
    index=False
)

print("Parquet generado")