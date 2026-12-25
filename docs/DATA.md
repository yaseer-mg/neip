# Data and methodology

## Source

`data/NEIP_developer_test_dataset.xlsx` contains synthetic demonstration data:

- `State_Indicators`: 37 rows for 36 states and the Federal Capital Territory
- `Demo_Project_Records`: 60 fictional energy projects
- `Data_Dictionary` and `Read_Me`: field definitions and usage rules

Expected initial counts are 37 states, 37 indicator rows, and 60 projects.

## Indicators

| Indicator | Meaning |
|---|---|
| `population_millions` | Synthetic population used for weighting |
| `electricity_access_pct` | Synthetic electricity-access percentage |
| `grid_supply_reliability_pct` | Synthetic grid reliability percentage |
| `clean_cooking_access_pct` | Synthetic clean-cooking access percentage |
| `mini_grid_sites` | Synthetic mini-grid count |
| `solar_public_facility_projects` | Synthetic solar public-facility count |
| `avg_tariff_ngn_kwh` | Illustrative average tariff in NGN/kWh |

Every state-indicator and project record retains a required `data_status` value. The interface displays it in map popups, tables, and metadata.

## Methodology and limitations

Dashboard averages use state indicator rows. Population-weighted percentages use `population_millions`. Rankings sort the selected metric after server-side validation. Locations are single reference points from latitude/longitude values, not administrative boundaries.

All values are fictional and must not be interpreted as official statistics. The workbook currently contains only reporting year 2025, so trend analysis is not meaningful. Project records are demonstrations and may not represent real projects.
